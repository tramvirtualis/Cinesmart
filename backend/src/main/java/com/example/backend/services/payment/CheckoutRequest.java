package com.example.backend.services.payment;

import com.example.backend.dtos.CreatePaymentRequest;

import java.util.List;
import java.util.Map;

/**
 * Thông tin đặt vé / đồ ăn dùng chung cho mọi cổng thanh toán.
 * showtimeId luôn null với đơn chỉ có đồ ăn (không có ghế).
 */
public record CheckoutRequest(
        Long showtimeId,
        List<String> seatIds,
        List<Map<String, Object>> foodCombos,
        String voucherCode,
        Long cinemaComplexId
) {
    public CheckoutRequest {
        seatIds = seatIds != null ? List.copyOf(seatIds) : List.of();
        foodCombos = foodCombos != null ? List.copyOf(foodCombos) : List.of();
        if (seatIds.isEmpty()) {
            showtimeId = null;
        }
    }

    public boolean hasSeats() {
        return showtimeId != null && !seatIds.isEmpty();
    }

    public static CheckoutRequest from(CreatePaymentRequest request) {
        return new CheckoutRequest(
                request.getShowtimeId(),
                request.getSeatIds(),
                request.getFoodCombos(),
                request.getVoucherCode(),
                request.getCinemaComplexId());
    }
}
