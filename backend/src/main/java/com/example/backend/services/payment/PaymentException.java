package com.example.backend.services.payment;

import org.springframework.http.HttpStatus;

import java.util.Map;

/**
 * Lỗi nghiệp vụ khi tạo thanh toán. Controller trả về
 * {@code {success: false, message, ...extras}} với HTTP status tương ứng.
 */
public class PaymentException extends RuntimeException {

    private final HttpStatus status;
    private final Map<String, Object> extras;

    public PaymentException(HttpStatus status, String message) {
        this(status, message, Map.of());
    }

    public PaymentException(HttpStatus status, String message, Map<String, Object> extras) {
        super(message);
        this.status = status;
        this.extras = extras;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Map<String, Object> getExtras() {
        return extras;
    }

    public static PaymentException duplicateOrder(Long existingOrderId) {
        return new PaymentException(HttpStatus.CONFLICT, "Đơn hàng đang được xử lý, vui lòng đợi...",
                Map.of("orderId", existingOrderId));
    }

    public static PaymentException userBlocked() {
        return new PaymentException(HttpStatus.BAD_REQUEST,
                "Tài khoản của bạn đã bị chặn. Vui lòng liên hệ quản trị viên để được hỗ trợ.");
    }
}
