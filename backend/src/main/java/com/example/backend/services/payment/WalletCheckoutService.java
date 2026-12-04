package com.example.backend.services.payment;

import com.example.backend.dtos.CreatePaymentRequest;
import com.example.backend.dtos.VerifyPinRequestDTO;
import com.example.backend.entities.Order;
import com.example.backend.entities.User;
import com.example.backend.entities.enums.PaymentMethod;
import com.example.backend.services.OrderService;
import com.example.backend.services.WalletPinService;
import com.example.backend.services.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Thanh toán bằng ví Cinesmart: xác thực PIN → tạo đơn → trừ ví → đánh dấu PAID.
 * Nếu lỗi giữa chừng: hoàn tiền (nếu đã trừ) và xóa đơn chưa PAID.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WalletCheckoutService {

    private final OrderService orderService;
    private final WalletService walletService;
    private final WalletPinService walletPinService;
    private final PaymentOrderHelper orderHelper;
    private final PaymentFulfillmentService fulfillmentService;

    public Map<String, Object> pay(User user, CreatePaymentRequest request) {
        orderHelper.ensureNotBlocked(user);

        CheckoutRequest checkout = CheckoutRequest.from(request);
        Optional<Order> duplicate = orderHelper.findRecentDuplicate(user.getUserId(), checkout);
        if (duplicate.isPresent()) {
            throw PaymentException.duplicateOrder(duplicate.get().getOrderId());
        }

        verifyPin(user.getUserId(), request.getPin());

        BigDecimal amount = request.getAmount();
        Order order = null;
        boolean debited = false;
        try {
            order = orderHelper.createPendingOrder(user.getUserId(), checkout, amount, PaymentMethod.WALLET);
            order.setVnpTxnRef("WALLET-" + user.getUserId() + "_" + System.currentTimeMillis());
            order.setOrderInfo(PaymentOrderHelper.buildOrderInfo(request));
            order = orderService.save(order);

            try {
                walletService.debit(user.getUserId(), amount,
                        "Thanh toán đơn hàng #" + order.getOrderId(), "ORDER-" + order.getOrderId());
            } catch (IllegalStateException e) {
                log.warn("Insufficient wallet balance for user {}: {}", user.getUserId(), e.getMessage());
                throw new PaymentException(HttpStatus.BAD_REQUEST, "Số dư ví Cinesmart không đủ. Vui lòng nạp thêm tiền.");
            }
            debited = true;

            orderHelper.markPaid(order);
            order.setVnpResponseCode("00");
            order.setVnpTransactionStatus("WALLET_SUCCESS");
            order = orderService.save(order);
            log.info("Wallet payment succeeded for order {}", order.getOrderId());
        } catch (RuntimeException e) {
            rollback(user, order, amount, debited);
            throw e;
        }

        fulfillmentService.fulfill(order);

        Map<String, Object> data = new HashMap<>();
        data.put("orderId", order.getOrderId());
        data.put("txnRef", order.getVnpTxnRef());
        data.put("status", "PAID");
        data.put("paymentMethod", "WALLET");
        return data;
    }

    private void verifyPin(Long userId, String pin) {
        if (!walletPinService.hasPin(userId)) {
            throw new PaymentException(HttpStatus.BAD_REQUEST,
                    "Bạn chưa có mã PIN. Vui lòng tạo mã PIN trước khi thanh toán bằng ví Cinesmart.");
        }
        if (pin == null || pin.trim().isEmpty()) {
            throw new PaymentException(HttpStatus.BAD_REQUEST, "Vui lòng nhập mã PIN để xác thực thanh toán");
        }
        String trimmedPin = pin.trim();
        if (!trimmedPin.matches("^\\d{6}$")) {
            throw new PaymentException(HttpStatus.BAD_REQUEST, "Mã PIN phải có đúng 6 chữ số");
        }
        VerifyPinRequestDTO verifyRequest = new VerifyPinRequestDTO();
        verifyRequest.setPin(trimmedPin);
        try {
            // Ném exception nếu PIN sai hoặc đang bị khóa
            walletPinService.verifyPin(userId, verifyRequest);
        } catch (IllegalArgumentException | IllegalStateException e) {
            log.warn("PIN verification failed for user {}: {}", userId, e.getMessage());
            throw new PaymentException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    /**
     * Chỉ được gọi khi chưa lưu thành công trạng thái PAID. Không dựa vào order.getStatus()
     * vì status được gán PAID trước khi save — nếu save lỗi vẫn phải hoàn tiền.
     */
    private void rollback(User user, Order order, BigDecimal amount, boolean debited) {
        if (order == null) {
            return;
        }
        if (debited) {
            try {
                walletService.credit(user.getUserId(), amount,
                        "Hoàn tiền do lỗi thanh toán đơn hàng #" + order.getOrderId(),
                        "REFUND-ORDER-" + order.getOrderId());
                log.info("Refunded {} to user {} for failed order {}", amount, user.getUserId(), order.getOrderId());
            } catch (Exception e) {
                log.error("Failed to refund wallet payment for order {}", order.getOrderId(), e);
            }
        }
        try {
            orderService.delete(order);
        } catch (Exception e) {
            log.error("Failed to delete order {} after payment error", order.getOrderId(), e);
        }
    }
}
