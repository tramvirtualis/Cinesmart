package com.example.backend.services.payment;

import com.example.backend.entities.Order;
import com.example.backend.entities.User;
import com.example.backend.entities.enums.PaymentMethod;
import com.example.backend.services.OrderService;
import com.example.backend.services.PaymentReturnUrlStore;
import com.example.backend.services.ZaloPayService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ZaloPayCheckoutService {

    private static final int PAYMENT_EXPIRE_MINUTES = 15;

    private final ZaloPayService zaloPayService;
    private final OrderService orderService;
    private final PaymentOrderHelper orderHelper;
    private final PaymentFulfillmentService fulfillmentService;
    private final PaymentReturnUrlStore paymentReturnUrlStore;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public enum StatusResult { ALREADY_PAID, JUST_PAID, PENDING }

    public record StatusCheck(StatusResult result, Order order) {}

    /**
     * Tạo order PENDING + đơn ZaloPay. Trả về data cho frontend (payment_url, app_trans_id, ...).
     */
    public Map<String, Object> createPayment(User user, Map<String, Object> request, String frontendUrl) {
        orderHelper.ensureNotBlocked(user);

        BigDecimal totalAmount = parseAmount(request.get("amount"));
        String description = request.get("description") != null
                ? request.get("description").toString()
                : "Thanh toán vé xem phim";
        CheckoutRequest checkout = parseBookingInfo(request.get("bookingInfo"));

        Optional<Order> duplicate = orderHelper.findRecentDuplicate(user.getUserId(), checkout);
        if (duplicate.isPresent()) {
            return retryDuplicate(duplicate.get(), totalAmount, description, frontendUrl);
        }

        Order order = orderHelper.createPendingOrder(user.getUserId(), checkout, totalAmount, PaymentMethod.ZALOPAY);
        String txnRef = user.getUserId() + "_" + System.currentTimeMillis();
        order.setVnpTxnRef(txnRef);
        order.setOrderInfo(description);
        order.setPaymentExpiredAt(PaymentOrderHelper.now().plusMinutes(PAYMENT_EXPIRE_MINUTES));
        if (PaymentOrderHelper.isTopUpDescription(description)) {
            order.setIsTopUp(true);
        }
        order = orderService.save(order);
        paymentReturnUrlStore.save(txnRef, frontendUrl);

        Map<String, Object> result = zaloPayService.createPaymentOrder(
                totalAmount.longValue(), description, txnRef, null, frontendUrl);
        log.info("ZaloPay create result for order {}: {}", order.getOrderId(), result);

        if (result == null || result.get("order_url") == null) {
            orderService.delete(order);
            throw gatewayError(result);
        }

        String appTransId = (String) result.get("app_trans_id");
        order.setVnpTxnRef(appTransId);
        orderService.save(order);
        paymentReturnUrlStore.save(appTransId, frontendUrl);

        Map<String, Object> data = new HashMap<>();
        data.put("payment_url", result.get("order_url"));
        data.put("app_trans_id", appTransId);
        data.put("orderId", order.getOrderId());
        data.put("txnRef", appTransId);
        data.put("zp_trans_token", result.get("zp_trans_token"));
        data.put("qr_code", result.get("qr_code"));
        return data;
    }

    /**
     * Xử lý callback ZaloPay. Trả về false nếu MAC không hợp lệ.
     */
    public boolean handleCallback(String data, String mac) {
        if (!zaloPayService.verifyCallback(data, mac)) {
            return false;
        }
        try {
            Map<String, Object> dataMap = objectMapper.readValue(data, new TypeReference<>() {});
            String appTransId = (String) dataMap.get("app_trans_id");
            if (appTransId == null) {
                return true;
            }
            orderService.findByTxnRef(appTransId).ifPresent(order -> {
                boolean alreadyPaid = order.getVnpPayDate() != null;
                boolean needUpdate = false;
                if (!alreadyPaid) {
                    orderHelper.markPaid(order);
                    needUpdate = true;
                }
                Object zpTransToken = dataMap.get("zp_trans_token");
                if (zpTransToken != null && order.getVnpTransactionNo() == null) {
                    order.setVnpTransactionNo(zpTransToken.toString());
                    needUpdate = true;
                }
                if (needUpdate) {
                    orderService.save(order);
                }
                if (!alreadyPaid) {
                    fulfillmentService.fulfill(order);
                }
            });
        } catch (Exception e) {
            log.error("Error processing ZaloPay callback", e);
        }
        return true;
    }

    /**
     * Kiểm tra trạng thái đơn; nếu ZaloPay báo đã thanh toán mà DB chưa ghi nhận thì cập nhật luôn.
     * Trả về empty nếu không tìm thấy order.
     */
    public Optional<StatusCheck> checkStatus(String appTransId) {
        Optional<Order> orderOpt = orderService.findByTxnRef(appTransId);
        if (orderOpt.isEmpty()) {
            return Optional.empty();
        }
        Order order = orderOpt.get();
        if (order.getVnpPayDate() != null) {
            return Optional.of(new StatusCheck(StatusResult.ALREADY_PAID, order));
        }

        Map<String, Object> zpStatus = zaloPayService.getPaymentStatus(appTransId);
        log.info("ZaloPay status for {}: {}", appTransId, zpStatus);
        if (zpStatus != null && returnCode(zpStatus) == 1) {
            orderHelper.markPaid(order);
            if (zpStatus.get("zp_trans_id") != null) {
                order.setVnpTransactionNo(zpStatus.get("zp_trans_id").toString());
            }
            orderService.save(order);
            fulfillmentService.fulfill(order);
            return Optional.of(new StatusCheck(StatusResult.JUST_PAID, order));
        }
        // return_code 3 = đang xử lý; các trường hợp khác coi như chưa thanh toán
        return Optional.of(new StatusCheck(StatusResult.PENDING, order));
    }

    private Map<String, Object> retryDuplicate(Order existing, BigDecimal totalAmount, String description, String frontendUrl) {
        String existingTxnRef = existing.getVnpTxnRef();
        if (existingTxnRef != null && !existingTxnRef.isEmpty() && !existingTxnRef.startsWith("ORDER-")) {
            Map<String, Object> result = zaloPayService.createPaymentOrder(
                    totalAmount.longValue(), description, existingTxnRef, null, frontendUrl);
            if (result != null && result.get("order_url") != null) {
                Map<String, Object> data = new HashMap<>();
                data.put("payment_url", result.get("order_url"));
                data.put("app_trans_id", result.get("app_trans_id"));
                data.put("orderId", existing.getOrderId());
                return data;
            }
        }
        throw PaymentException.duplicateOrder(existing.getOrderId());
    }

    private static PaymentException gatewayError(Map<String, Object> result) {
        String message = "Không thể tạo đơn hàng thanh toán";
        Map<String, Object> extras = new HashMap<>();
        if (result != null) {
            Object subReturnMsg = result.get("sub_return_message");
            Object returnMsg = result.get("return_message");
            if (subReturnMsg != null && !subReturnMsg.toString().isEmpty()) {
                message = subReturnMsg.toString();
            } else if (returnMsg != null && !returnMsg.toString().isEmpty()) {
                message = returnMsg.toString();
            }
            extras.put("return_code", result.get("return_code"));
            extras.put("sub_return_code", result.get("sub_return_code"));
        }
        extras.put("error", message);
        log.warn("ZaloPay create order failed: {}", message);
        return new PaymentException(HttpStatus.BAD_REQUEST, message, extras);
    }

    private static int returnCode(Map<String, Object> zpStatus) {
        // ZaloPay có thể trả về return_code hoặc returncode
        Object code = zpStatus.get("return_code") != null ? zpStatus.get("return_code") : zpStatus.get("returncode");
        return code != null ? Integer.parseInt(code.toString()) : -1;
    }

    private static BigDecimal parseAmount(Object amount) {
        if (amount instanceof Number number) {
            return BigDecimal.valueOf(number.doubleValue());
        }
        if (amount instanceof String text) {
            return new BigDecimal(text);
        }
        throw new IllegalArgumentException("Amount phải là số");
    }

    @SuppressWarnings("unchecked")
    private static CheckoutRequest parseBookingInfo(Object raw) {
        if (!(raw instanceof Map<?, ?>)) {
            return new CheckoutRequest(null, List.of(), List.of(), null, null);
        }
        Map<String, Object> bookingInfo = (Map<String, Object>) raw;
        return new CheckoutRequest(
                parseLong(bookingInfo.get("showtimeId")),
                (List<String>) bookingInfo.get("seatIds"),
                (List<Map<String, Object>>) bookingInfo.get("foodCombos"),
                bookingInfo.get("voucherCode") != null ? bookingInfo.get("voucherCode").toString() : null,
                parseLong(bookingInfo.get("cinemaComplexId")));
    }

    private static Long parseLong(Object value) {
        if (value instanceof Number number) {
            return number.longValue();
        }
        if (value == null) {
            return null;
        }
        String text = value.toString().trim();
        if (text.isEmpty() || text.equalsIgnoreCase("null")) {
            return null;
        }
        try {
            return Long.parseLong(text);
        } catch (NumberFormatException e) {
            log.warn("Invalid id format '{}', treating as null", text);
            return null;
        }
    }
}
