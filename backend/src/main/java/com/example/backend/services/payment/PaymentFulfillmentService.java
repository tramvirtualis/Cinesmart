package com.example.backend.services.payment;

import com.example.backend.entities.Customer;
import com.example.backend.entities.Order;
import com.example.backend.entities.User;
import com.example.backend.entities.Voucher;
import com.example.backend.entities.WalletTransaction;
import com.example.backend.entities.enums.PaymentMethod;
import com.example.backend.repositories.CustomerRepository;
import com.example.backend.repositories.WalletTransactionRepository;
import com.example.backend.services.EmailService;
import com.example.backend.services.LoyaltyService;
import com.example.backend.services.NotificationService;
import com.example.backend.services.OrderService;
import com.example.backend.services.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Các bước sau khi một đơn đã được đánh dấu PAID — dùng chung cho ZaloPay, MoMo, ví.
 * - Đơn nạp tiền: cộng tiền vào ví (idempotent), thông báo + email nạp tiền.
 * - Đơn đặt vé/đồ ăn: xóa voucher đã dùng, cập nhật hạng + cashback, thông báo + email vé.
 * Mọi lỗi ở đây chỉ được log, không làm hỏng luồng thanh toán.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentFulfillmentService {

    private static final String DEFAULT_TOP_UP_NOTE = "Nạp tiền vào ví Cinesmart";

    private final PaymentOrderHelper orderHelper;
    private final OrderService orderService;
    private final CustomerRepository customerRepository;
    private final WalletService walletService;
    private final WalletTransactionRepository walletTransactionRepository;
    private final LoyaltyService loyaltyService;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public void fulfill(Order paidOrder) {
        Order order = orderHelper.findWithDetails(paidOrder.getOrderId()).orElse(paidOrder);
        if (isTopUp(order)) {
            creditTopUp(order);
        } else {
            completeBooking(order);
        }
    }

    private boolean isTopUp(Order order) {
        if (Boolean.TRUE.equals(order.getIsTopUp())) {
            return true;
        }
        if (PaymentOrderHelper.isTopUpDescription(order.getOrderInfo())) {
            order.setIsTopUp(true);
            orderService.save(order);
            return true;
        }
        return false;
    }

    private void creditTopUp(Order order) {
        Long userId = order.getUser().getUserId();
        BigDecimal amount = order.getTotalAmount();
        try {
            if (walletTransactionRepository.existsByUserIdAndReferenceCodePattern(userId, "TOPUP-" + order.getOrderId() + "%")) {
                log.info("Wallet already credited for top-up order {}", order.getOrderId());
                return;
            }
            String note = order.getOrderInfo() != null && !order.getOrderInfo().isEmpty()
                    ? order.getOrderInfo()
                    : DEFAULT_TOP_UP_NOTE;
            String txnRef = "TOPUP-" + order.getOrderId() + "-" + System.currentTimeMillis();
            WalletTransaction transaction = walletService.credit(userId, amount, note, txnRef);
            log.info("Credited {} to wallet of user {} for top-up order {}", amount, userId, order.getOrderId());

            notifySafely(() -> notificationService.notifyTopUpSuccess(userId, order.getOrderId(), formatVnd(amount)),
                    "top-up notification", order);
            sendTopUpEmail(order, transaction);
        } catch (Exception e) {
            log.error("Error crediting wallet for top-up order {}", order.getOrderId(), e);
        }
    }

    private void completeBooking(Order order) {
        removeVoucherFromUser(order);
        notifySafely(() -> loyaltyService.updateTierAndProvideCashback(order.getUser().getUserId(), order),
                "loyalty update", order);
        notifySafely(() -> notificationService.notifyOrderSuccess(
                        order.getUser().getUserId(), order.getOrderId(), formatVnd(order.getTotalAmount())),
                "order notification", order);
        notifySafely(() -> emailService.sendBookingConfirmationEmail(order), "booking email", order);
    }

    /**
     * Xóa voucher khỏi danh sách voucher của customer khi đơn thanh toán thành công.
     */
    private void removeVoucherFromUser(Order order) {
        Voucher voucher = order.getVoucher();
        User user = order.getUser();
        if (voucher == null || !(user instanceof Customer)) {
            return;
        }
        try {
            customerRepository.findByIdWithVouchers(user.getUserId()).ifPresent(customer -> {
                if (customer.getVouchers() != null
                        && customer.getVouchers().removeIf(v -> v.getVoucherId().equals(voucher.getVoucherId()))) {
                    customerRepository.save(customer);
                    log.info("Removed voucher {} from user {} after successful payment", voucher.getCode(), user.getUserId());
                }
            });
        } catch (Exception e) {
            log.error("Error removing voucher from user {}", user.getUserId(), e);
        }
    }

    private void sendTopUpEmail(Order order, WalletTransaction transaction) {
        notifySafely(() -> {
            User user = order.getUser();
            String userName = user instanceof Customer customer ? customer.getName() : user.getUsername();
            String txnRef = transaction.getReferenceCode() != null
                    ? transaction.getReferenceCode()
                    : "TOPUP-" + order.getOrderId();
            LocalDateTime transactionTime = transaction.getCreatedAt() != null
                    ? transaction.getCreatedAt()
                    : PaymentOrderHelper.now();
            emailService.sendTopUpConfirmationEmail(
                    user.getEmail(), userName, order.getTotalAmount(), transaction.getBalanceAfter(),
                    txnRef, transactionTime, paymentMethodName(order.getPaymentMethod()));
        }, "top-up email", order);
    }

    private static String paymentMethodName(PaymentMethod paymentMethod) {
        if (paymentMethod == null) return "Chưa xác định";
        return switch (paymentMethod) {
            case MOMO -> "MoMo";
            case ZALOPAY -> "ZaloPay";
            case VNPAY -> "VNPay";
            case WALLET -> "Ví Cinesmart";
            default -> paymentMethod.name();
        };
    }

    private static String formatVnd(BigDecimal amount) {
        return amount.setScale(0, RoundingMode.HALF_UP).toPlainString() + " VND";
    }

    private static void notifySafely(Runnable action, String what, Order order) {
        try {
            action.run();
        } catch (Exception e) {
            log.error("Error in {} for order {}: {}", what, order.getOrderId(), e.getMessage());
        }
    }
}
