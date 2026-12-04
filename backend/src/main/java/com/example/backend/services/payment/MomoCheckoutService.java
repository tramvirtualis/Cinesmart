package com.example.backend.services.payment;

import com.example.backend.dtos.CreatePaymentRequest;
import com.example.backend.dtos.MomoCreatePaymentResponse;
import com.example.backend.entities.Order;
import com.example.backend.entities.User;
import com.example.backend.entities.enums.PaymentMethod;
import com.example.backend.repositories.VoucherRepository;
import com.example.backend.services.MomoService;
import com.example.backend.services.OrderService;
import com.example.backend.services.PaymentReturnUrlStore;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
@Slf4j
public class MomoCheckoutService {

    private static final int PAYMENT_EXPIRE_MINUTES = 15;

    private final MomoService momoService;
    private final OrderService orderService;
    private final VoucherRepository voucherRepository;
    private final PaymentOrderHelper orderHelper;
    private final PaymentFulfillmentService fulfillmentService;
    private final PaymentReturnUrlStore paymentReturnUrlStore;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public record IpnResult(int resultCode, String message) {}

    /**
     * Tạo order PENDING + link thanh toán MoMo. Trả về data (paymentUrl, orderId, txnRef).
     */
    public Map<String, Object> createPayment(User user, CreatePaymentRequest request,
                                             String frontendUrl, String callbackUrl) throws JsonProcessingException {
        orderHelper.ensureNotBlocked(user);
        if (request.getVoucherId() != null && voucherRepository.findById(request.getVoucherId()).isEmpty()) {
            throw new IllegalArgumentException("Không tìm thấy voucher");
        }

        CheckoutRequest checkout = CheckoutRequest.from(request);
        Optional<Order> duplicate = orderHelper.findRecentDuplicate(user.getUserId(), checkout);
        if (duplicate.isPresent()) {
            throw PaymentException.duplicateOrder(duplicate.get().getOrderId());
        }

        Order order = orderHelper.createPendingOrder(user.getUserId(), checkout, request.getAmount(), PaymentMethod.MOMO);
        String orderInfo = PaymentOrderHelper.buildOrderInfo(request);
        order.setVnpTxnRef(user.getUserId() + "_" + System.currentTimeMillis());
        order.setOrderInfo(orderInfo);
        order.setPaymentExpiredAt(PaymentOrderHelper.now().plusMinutes(PAYMENT_EXPIRE_MINUTES));
        if (PaymentOrderHelper.isTopUpDescription(request.getOrderDescription())
                || PaymentOrderHelper.isTopUpDescription(orderInfo)) {
            order.setIsTopUp(true);
        }
        order = orderService.save(order);
        paymentReturnUrlStore.save(order.getVnpTxnRef(), frontendUrl);

        MomoCreatePaymentResponse momoResponse = momoService.createPayment(
                order.getVnpTxnRef(),
                UUID.randomUUID().toString(),
                request.getAmount(),
                order.getOrderInfo(),
                buildExtraData(user, checkout, request),
                callbackUrl,
                callbackUrl);
        if (momoResponse == null || momoResponse.getPayUrl() == null) {
            orderService.delete(order);
            throw new IllegalStateException("MoMo không trả về liên kết thanh toán");
        }

        Map<String, Object> data = new HashMap<>();
        data.put("paymentUrl", momoResponse.getPayUrl());
        data.put("orderId", order.getOrderId());
        data.put("txnRef", order.getVnpTxnRef());
        return data;
    }

    /**
     * IPN (server-to-server) từ MoMo.
     */
    public IpnResult handleIpn(Map<String, String> params) {
        if (!momoService.validateIpnSignature(params)) {
            return new IpnResult(1, "Invalid signature");
        }
        String txnRef = params.get("orderId");
        if (txnRef == null) {
            return new IpnResult(2, "Missing orderId");
        }
        Optional<Order> orderOpt = orderService.findByTxnRef(txnRef);
        if (orderOpt.isEmpty()) {
            return new IpnResult(3, "Order not found");
        }
        Order order = orderOpt.get();

        String expectedAmount = order.getTotalAmount().setScale(0, RoundingMode.HALF_UP).toPlainString();
        if (!expectedAmount.equals(params.get("amount"))) {
            return new IpnResult(4, "Invalid amount");
        }

        String resultCode = params.get("resultCode");
        if (!"0".equals(resultCode)) {
            // Thanh toán thất bại - xóa Order vì chỉ lưu đơn thành công
            orderService.delete(order);
            return new IpnResult(0, "Confirm Success");
        }

        boolean alreadyPaid = order.getVnpPayDate() != null;
        boolean needUpdate = !alreadyPaid;
        if (!alreadyPaid) {
            orderHelper.markPaid(order);
        }
        needUpdate |= fillIfMissing(order.getVnpTransactionNo(), params.get("transId"), order::setVnpTransactionNo);
        needUpdate |= fillIfMissing(order.getVnpBankCode(), params.getOrDefault("payType", "MOMO"), order::setVnpBankCode);
        needUpdate |= fillIfMissing(order.getVnpResponseCode(), resultCode, order::setVnpResponseCode);
        needUpdate |= fillIfMissing(order.getVnpTransactionStatus(), params.get("message"), order::setVnpTransactionStatus);
        if (needUpdate) {
            orderService.save(order);
        }
        if (!alreadyPaid) {
            fulfillmentService.fulfill(order);
        }
        return new IpnResult(0, "Confirm Success");
    }

    /**
     * Redirect trình duyệt từ MoMo về backend. Xử lý thanh toán tại đây luôn
     * vì khi chạy localhost MoMo không gọi được IPN.
     */
    @Transactional
    public void handleRedirect(Map<String, String> params) {
        String txnRef = params.getOrDefault("orderId", "");
        String resultCode = params.getOrDefault("resultCode", "");
        if (!"0".equals(resultCode) || txnRef.isEmpty()) {
            return;
        }
        try {
            orderService.findByTxnRef(txnRef).ifPresent(order -> {
                if (order.getVnpPayDate() != null) {
                    log.info("MoMo redirect - order {} already processed", order.getOrderId());
                    return;
                }
                orderHelper.markPaid(order);
                order.setVnpResponseCode(resultCode);
                String transId = params.get("transId");
                if (transId != null && !transId.isEmpty()) {
                    order.setVnpTransactionNo(transId);
                }
                orderService.save(order);
                fulfillmentService.fulfill(order);
            });
        } catch (Exception e) {
            log.error("MoMo redirect - error processing payment for {}", txnRef, e);
        }
    }

    /**
     * Hỏi MoMo trạng thái giao dịch cho đơn chưa ghi nhận thanh toán; cập nhật nếu đã thành công.
     */
    public void syncStatus(Order order) {
        try {
            Map<String, Object> response = momoService.queryTransaction(order.getVnpTxnRef());
            log.info("MoMo query for order {}: {}", order.getOrderId(), response);
            Object resultCode = response != null ? response.get("resultCode") : null;
            if (resultCode == null || Integer.parseInt(resultCode.toString()) != 0) {
                return;
            }
            orderHelper.markPaid(order);
            Object transId = response.get("transId");
            if (transId != null) {
                order.setVnpTransactionNo(transId.toString());
            }
            orderService.save(order);
            fulfillmentService.fulfill(order);
        } catch (Exception e) {
            log.error("Error checking MoMo status for order {}", order.getOrderId(), e);
        }
    }

    private String buildExtraData(User user, CheckoutRequest checkout, CreatePaymentRequest request)
            throws JsonProcessingException {
        Map<String, Object> bookingInfo = new HashMap<>();
        bookingInfo.put("userId", user.getUserId());
        bookingInfo.put("showtimeId", checkout.showtimeId());
        bookingInfo.put("seatIds", checkout.seatIds());
        bookingInfo.put("foodCombos", checkout.foodCombos());
        bookingInfo.put("totalAmount", request.getAmount());
        bookingInfo.put("voucherCode", checkout.voucherCode());
        String json = objectMapper.writeValueAsString(bookingInfo);
        return Base64.getEncoder().encodeToString(json.getBytes(StandardCharsets.UTF_8));
    }

    private static boolean fillIfMissing(String current, String value, Consumer<String> setter) {
        if (current == null && value != null && !value.isEmpty()) {
            setter.accept(value);
            return true;
        }
        return false;
    }
}
