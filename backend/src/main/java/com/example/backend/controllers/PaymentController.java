package com.example.backend.controllers;

import com.example.backend.config.PaymentUrlResolver;
import com.example.backend.dtos.CreatePaymentRequest;
import com.example.backend.entities.Order;
import com.example.backend.entities.User;
import com.example.backend.entities.enums.PaymentMethod;
import com.example.backend.repositories.UserRepository;
import com.example.backend.services.EmailService;
import com.example.backend.services.OrderService;
import com.example.backend.services.PaymentReturnUrlStore;
import com.example.backend.services.payment.MomoCheckoutService;
import com.example.backend.services.payment.PaymentException;
import com.example.backend.services.payment.PaymentOrderHelper;
import com.example.backend.services.payment.WalletCheckoutService;
import com.example.backend.services.payment.ZaloPayCheckoutService;
import com.example.backend.services.payment.ZaloPayCheckoutService.StatusCheck;
import com.example.backend.services.payment.ZaloPayCheckoutService.StatusResult;
import com.example.backend.utils.JwtUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Endpoint thanh toán. Logic nằm ở services.payment:
 * ZaloPayCheckoutService, MomoCheckoutService, WalletCheckoutService.
 */
@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin
public class PaymentController {

    private final ZaloPayCheckoutService zaloPayCheckoutService;
    private final MomoCheckoutService momoCheckoutService;
    private final WalletCheckoutService walletCheckoutService;
    private final PaymentOrderHelper orderHelper;
    private final OrderService orderService;
    private final EmailService emailService;
    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;
    private final PaymentUrlResolver paymentUrlResolver;
    private final PaymentReturnUrlStore paymentReturnUrlStore;

    // ==================== ZaloPay ====================

    @PostMapping("/zalopay/create")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> createZaloPayOrder(@RequestBody Map<String, Object> request,
                                                HttpServletRequest httpRequest) {
        try {
            User user = getCurrentUser().orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
            Object requestedFrontend = request.get("frontendUrl");
            String frontendUrl = paymentUrlResolver.resolveFrontendUrl(
                    requestedFrontend != null ? requestedFrontend.toString() : null, httpRequest);

            Map<String, Object> data = zaloPayCheckoutService.createPayment(user, request, frontendUrl);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", data);
            return ResponseEntity.ok(response);
        } catch (PaymentException e) {
            return paymentError(e);
        } catch (Exception e) {
            log.error("Error in createZaloPayOrder", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(errorBody("Có lỗi xảy ra: " + e.getMessage()));
        }
    }

    @PostMapping("/zalopay/callback")
    public ResponseEntity<?> zaloPayCallback(@RequestBody Map<String, Object> callbackData) {
        try {
            String data = callbackData.get("data") != null ? callbackData.get("data").toString() : "";
            String mac = callbackData.get("mac") != null ? callbackData.get("mac").toString() : "";
            if (zaloPayCheckoutService.handleCallback(data, mac)) {
                return ResponseEntity.ok(zaloPayCallbackBody(1, "success"));
            }
            return ResponseEntity.badRequest().body(zaloPayCallbackBody(-1, "Invalid mac"));
        } catch (Exception e) {
            log.error("Error in ZaloPay callback", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(zaloPayCallbackBody(-1, "Error: " + e.getMessage()));
        }
    }

    @GetMapping("/zalopay/status/{appTransId}")
    public ResponseEntity<?> checkZaloPayStatus(@PathVariable String appTransId) {
        try {
            Optional<StatusCheck> check = zaloPayCheckoutService.checkStatus(appTransId);
            if (check.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorBody("Không tìm thấy đơn hàng"));
            }
            StatusResult result = check.get().result();
            if (result == StatusResult.PENDING) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("status", "pending");
                return ResponseEntity.ok(response);
            }
            String message = result == StatusResult.JUST_PAID ? "Thanh toán thành công" : "Lấy thông tin đơn hàng thành công";
            return ResponseEntity.ok(successBody(message, PaymentOrderHelper.toDto(check.get().order())));
        } catch (Exception e) {
            log.error("Error checking ZaloPay status for {}", appTransId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorBody(e.getMessage()));
        }
    }

    // ==================== MoMo ====================

    @PostMapping("/momo/create")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> createMomoPayment(@Valid @RequestBody CreatePaymentRequest request,
                                               BindingResult bindingResult,
                                               HttpServletRequest httpRequest) {
        if (bindingResult.hasErrors()) {
            return ResponseEntity.badRequest().body(validationErrorBody(bindingResult));
        }
        try {
            User user = getCurrentUser().orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
            String frontendUrl = paymentUrlResolver.resolveFrontendUrl(request.getFrontendUrl(), httpRequest);
            String callbackUrl = paymentUrlResolver.buildBackendCallbackUrl(httpRequest, "/api/payment/momo/ipn");

            Map<String, Object> data = momoCheckoutService.createPayment(user, request, frontendUrl, callbackUrl);
            return ResponseEntity.ok(successBody("Khởi tạo thanh toán thành công", data));
        } catch (PaymentException e) {
            return paymentError(e);
        } catch (RuntimeException e) {
            log.error("Failed to create MoMo payment: {}", e.getMessage());
            return ResponseEntity.badRequest().body(errorBody(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error while creating MoMo payment", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(errorBody("Không thể khởi tạo thanh toán. Vui lòng thử lại."));
        }
    }

    @PostMapping("/momo/ipn")
    public ResponseEntity<Map<String, Object>> handleMomoIpn(@RequestBody Map<String, Object> body) {
        Map<String, String> params = body.entrySet().stream()
                .collect(Collectors.toMap(Map.Entry::getKey, e -> String.valueOf(e.getValue())));
        MomoCheckoutService.IpnResult result = momoCheckoutService.handleIpn(params);
        Map<String, Object> response = new HashMap<>();
        response.put("resultCode", result.resultCode());
        response.put("message", result.message());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/momo/ipn")
    public void handleMomoRedirect(@RequestParam Map<String, String> params,
                                   HttpServletRequest httpRequest,
                                   HttpServletResponse response) throws IOException {
        momoCheckoutService.handleRedirect(params);

        String txnRef = params.getOrDefault("orderId", "");
        String returnBase = paymentReturnUrlStore.resolve(txnRef, paymentUrlResolver.resolveFrontendUrl(null, httpRequest));
        paymentReturnUrlStore.remove(txnRef);

        Map<String, String> query = new LinkedHashMap<>();
        query.put("orderId", txnRef);
        query.put("resultCode", params.getOrDefault("resultCode", ""));
        query.put("amount", params.getOrDefault("amount", ""));
        String queryString = query.entrySet().stream()
                .filter(e -> !e.getValue().isEmpty())
                .map(e -> e.getKey() + "=" + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
                .collect(Collectors.joining("&"));

        String redirectUrl = paymentUrlResolver.buildFrontendReturnUrl(returnBase, "/payment/success");
        response.sendRedirect(queryString.isEmpty() ? redirectUrl : redirectUrl + "?" + queryString);
    }

    // ==================== Orders ====================

    /**
     * Gửi email xác nhận đặt vé — fallback khi callback/IPN không được gọi.
     */
    @PostMapping("/orders/{orderId}/send-confirmation-email")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> sendBookingConfirmationEmail(@PathVariable Long orderId) {
        try {
            User currentUser = getCurrentUser().orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));
            Optional<Order> orderOpt = orderHelper.findWithDetails(orderId);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorBody("Không tìm thấy đơn hàng"));
            }
            Order order = orderOpt.get();
            if (!order.getUser().getUserId().equals(currentUser.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorBody("Bạn không có quyền xem đơn hàng này"));
            }
            // Đã có vnpPayDate nghĩa là callback/IPN đã gửi email rồi
            if (order.getVnpPayDate() != null) {
                return ResponseEntity.ok(successBody("Email đã được gửi từ hệ thống", null));
            }
            boolean hasTickets = order.getTickets() != null && !order.getTickets().isEmpty();
            boolean hasCombos = order.getOrderCombos() != null && !order.getOrderCombos().isEmpty();
            if (!hasTickets && !hasCombos) {
                return ResponseEntity.badRequest().body(errorBody("Đơn hàng không có vé xem phim cũng không có đồ ăn"));
            }
            emailService.sendBookingConfirmationEmail(order);
            return ResponseEntity.ok(successBody("Email xác nhận đã được gửi", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(errorBody("Không thể gửi email: " + e.getMessage()));
        }
    }

    @GetMapping("/orders/{txnRef}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> getOrderByTxnRef(@PathVariable String txnRef) {
        try {
            Order found = orderService.findByTxnRef(txnRef).orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
            User currentUser = getCurrentUser().orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

            Optional<Order> orderOpt = orderHelper.findWithDetails(found.getOrderId());
            if (orderOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorBody("Không tìm thấy đơn hàng"));
            }
            Order order = orderOpt.get();
            if (order.getUser() == null || !order.getUser().getUserId().equals(currentUser.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorBody("Bạn không có quyền xem đơn hàng này"));
            }

            // Đơn MoMo chưa ghi nhận thanh toán: hỏi MoMo trạng thái thực tế
            if (order.getVnpPayDate() == null && order.getPaymentMethod() == PaymentMethod.MOMO) {
                momoCheckoutService.syncStatus(order);
                order = orderHelper.findWithDetails(order.getOrderId()).orElse(order);
            }
            return ResponseEntity.ok(successBody("Lấy thông tin đơn hàng thành công", PaymentOrderHelper.toDto(order)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorBody(e.getMessage()));
        }
    }

    // ==================== Wallet ====================

    @PostMapping("/wallet/create")
    public ResponseEntity<?> createWalletPayment(@Valid @RequestBody CreatePaymentRequest request,
                                                 BindingResult bindingResult,
                                                 @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (bindingResult.hasErrors()) {
            return ResponseEntity.badRequest().body(validationErrorBody(bindingResult));
        }
        // /api/payment/wallet/** là permitAll nên lấy user từ SecurityContext, nếu không có thì từ token
        User user = getCurrentUser().or(() -> userFromBearerToken(authHeader)).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorBody("Vui lòng đăng nhập để thanh toán"));
        }
        try {
            Map<String, Object> data = walletCheckoutService.pay(user, request);
            return ResponseEntity.ok(successBody("Thanh toán bằng ví Cinesmart thành công", data));
        } catch (PaymentException e) {
            return paymentError(e);
        } catch (IllegalStateException | IllegalArgumentException e) {
            log.warn("Failed to create wallet payment: {}", e.getMessage());
            String message = e.getMessage() != null ? e.getMessage() : "Không thể thanh toán bằng ví Cinesmart";
            return ResponseEntity.badRequest().body(errorBody(message));
        } catch (Exception e) {
            log.error("Unexpected error while creating wallet payment", e);
            String message = e.getMessage() != null ? e.getMessage() : "Không thể thanh toán bằng ví. Vui lòng thử lại.";
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorBody(message));
        }
    }

    // ==================== Helpers ====================

    private Optional<User> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return Optional.empty();
        }
        return userRepository.findByUsername(authentication.getName());
    }

    private Optional<User> userFromBearerToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return Optional.empty();
        }
        try {
            String token = authHeader.substring(7);
            if (!jwtUtils.validateJwtToken(token)) {
                return Optional.empty();
            }
            return userRepository.findByUsername(jwtUtils.getUsernameFromJwtToken(token));
        } catch (Exception e) {
            log.warn("Error parsing bearer token: {}", e.getMessage());
            return Optional.empty();
        }
    }

    private static ResponseEntity<Map<String, Object>> paymentError(PaymentException e) {
        Map<String, Object> body = errorBody(e.getMessage());
        body.putAll(e.getExtras());
        return ResponseEntity.status(e.getStatus()).body(body);
    }

    private static Map<String, Object> successBody(String message, Object data) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", message);
        response.put("data", data);
        return response;
    }

    private static Map<String, Object> errorBody(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("message", message);
        return response;
    }

    private static Map<String, Object> validationErrorBody(BindingResult bindingResult) {
        Map<String, Object> response = errorBody("Dữ liệu không hợp lệ");
        Map<String, String> errors = new HashMap<>();
        bindingResult.getFieldErrors().forEach(error -> errors.put(error.getField(), error.getDefaultMessage()));
        response.put("errors", errors);
        return response;
    }

    private static Map<String, Object> zaloPayCallbackBody(int code, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("return_code", code);
        response.put("return_message", message);
        return response;
    }
}
