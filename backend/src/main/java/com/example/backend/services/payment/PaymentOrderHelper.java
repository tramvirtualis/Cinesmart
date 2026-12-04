package com.example.backend.services.payment;

import com.example.backend.dtos.CreatePaymentRequest;
import com.example.backend.dtos.PaymentOrderResponseDTO;
import com.example.backend.entities.Order;
import com.example.backend.entities.User;
import com.example.backend.entities.enums.OrderStatus;
import com.example.backend.entities.enums.PaymentMethod;
import com.example.backend.repositories.OrderRepository;
import com.example.backend.services.OrderCreationService;
import com.example.backend.services.OrderCreationService.FoodComboRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * Các bước dùng chung khi tạo đơn cho mọi cổng thanh toán:
 * chặn đơn trùng (double-click), parse combo, tạo order PENDING, map DTO.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentOrderHelper {

    public static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final long DUPLICATE_WINDOW_SECONDS = 10;
    private static final String TOP_UP_KEYWORD = "nạp tiền";

    private final OrderRepository orderRepository;
    private final OrderCreationService orderCreationService;

    public static LocalDateTime now() {
        return LocalDateTime.now(ZONE);
    }

    public static boolean isTopUpDescription(String text) {
        return text != null && text.toLowerCase().contains(TOP_UP_KEYWORD);
    }

    public static String buildOrderInfo(CreatePaymentRequest request) {
        if (request.getOrderDescription() != null && !request.getOrderDescription().isBlank()) {
            return request.getOrderDescription();
        }
        return "Thanh toán đơn hàng tại Cinesmart";
    }

    public void ensureNotBlocked(User user) {
        if (Boolean.FALSE.equals(user.getStatus())) {
            throw PaymentException.userBlocked();
        }
    }

    /**
     * Đơn cùng ghế (hoặc cùng là đơn đồ ăn) của user tạo trong 10 giây gần đây.
     */
    public Optional<Order> findRecentDuplicate(Long userId, CheckoutRequest checkout) {
        LocalDateTime since = now().minusSeconds(DUPLICATE_WINDOW_SECONDS);
        List<String> requestSeats = sorted(checkout.seatIds());
        return orderRepository.findByUserUserIdOrderByOrderDateDesc(userId).stream()
                .filter(o -> o.getOrderDate() != null && o.getOrderDate().isAfter(since))
                .filter(o -> checkout.hasSeats()
                        ? sameSeats(o, checkout.showtimeId(), requestSeats)
                        : !checkout.foodCombos().isEmpty() && o.getOrderCombos() != null && !o.getOrderCombos().isEmpty())
                .findFirst();
    }

    public Order createPendingOrder(Long userId, CheckoutRequest checkout, BigDecimal amount, PaymentMethod method) {
        return orderCreationService.createOrder(
                userId,
                checkout.showtimeId(),
                checkout.seatIds(),
                toFoodComboRequests(checkout.foodCombos()),
                amount,
                method,
                checkout.voucherCode(),
                checkout.cinemaComplexId());
    }

    public Optional<Order> findWithDetails(Long orderId) {
        return orderRepository.findByIdWithDetails(orderId);
    }

    public void markPaid(Order order) {
        order.setVnpPayDate(now());
        order.setStatus(OrderStatus.PAID);
    }

    public static PaymentOrderResponseDTO toDto(Order order) {
        return new PaymentOrderResponseDTO(
                order.getOrderId(),
                order.getVnpTxnRef(),
                order.getTotalAmount(),
                order.getPaymentMethod(),
                order.getVnpResponseCode(),
                order.getVnpTransactionNo(),
                order.getVnpBankCode(),
                order.getOrderDate(),
                order.getVnpPayDate(),
                order.getIsTopUp());
    }

    private static boolean sameSeats(Order order, Long showtimeId, List<String> requestSeats) {
        if (order.getTickets() == null || order.getTickets().isEmpty()) {
            return false;
        }
        if (!showtimeId.equals(order.getTickets().get(0).getShowtime().getShowtimeId())) {
            return false;
        }
        List<String> orderSeats = order.getTickets().stream()
                .map(t -> t.getSeat().getSeatRow() + t.getSeat().getSeatColumn())
                .sorted()
                .toList();
        return orderSeats.equals(requestSeats);
    }

    private static List<String> sorted(List<String> seats) {
        List<String> copy = new ArrayList<>(seats);
        copy.sort(String::compareTo);
        return copy;
    }

    private static List<FoodComboRequest> toFoodComboRequests(List<Map<String, Object>> foodCombos) {
        return foodCombos.stream()
                .map(map -> {
                    try {
                        return new FoodComboRequest(
                                Long.parseLong(map.get("foodComboId").toString()),
                                Integer.parseInt(map.get("quantity").toString()));
                    } catch (Exception e) {
                        log.warn("Bỏ qua food combo không hợp lệ {}: {}", map, e.getMessage());
                        return null;
                    }
                })
                .filter(Objects::nonNull)
                .toList();
    }
}
