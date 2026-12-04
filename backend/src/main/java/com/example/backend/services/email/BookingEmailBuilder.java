package com.example.backend.services.email;

import com.example.backend.entities.*;
import com.example.backend.entities.enums.RoomType;
import com.example.backend.repositories.CinemaComplexRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

import static com.example.backend.services.email.EmailTemplateRenderer.escape;

/**
 * Dựng email xác nhận đơn hàng: vé xem phim (mỗi suất chiếu một QR), đồ ăn, hoặc cả hai.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class BookingEmailBuilder {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter BOOKING_ID_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    private final EmailTemplateRenderer renderer;
    private final QrCodeGenerator qrCodeGenerator;
    private final CinemaComplexRepository cinemaComplexRepository;

    /** Nội dung email + ảnh QR nhúng inline theo Content-ID. */
    public record BookingEmail(String subject, String html, Map<String, byte[]> inlineImages) {}

    /**
     * Trả về empty nếu đơn không có vé lẫn đồ ăn, hoặc dữ liệu vé thiếu (không gửi email).
     */
    public Optional<BookingEmail> build(Order order) {
        boolean hasTickets = order.getTickets() != null && !order.getTickets().isEmpty();
        boolean hasCombos = order.getOrderCombos() != null && !order.getOrderCombos().isEmpty();
        if (!hasTickets && !hasCombos) {
            return Optional.empty();
        }
        if (hasTickets && !hasCompleteTicketData(order.getTickets().get(0))) {
            return Optional.empty();
        }

        Map<String, byte[]> images = new LinkedHashMap<>();
        String ticketsHtml = hasTickets ? buildTickets(order, images) : "";
        String foodHtml = hasCombos ? buildFood(order, hasTickets, images) : "";

        Map<String, String> values = new HashMap<>();
        values.put("heading", hasTickets && hasCombos ? "VÉ XEM PHIM &amp; ĐỒ ĂN" : hasTickets ? "VÉ XEM PHIM" : "ĐƠN HÀNG ĐỒ ĂN");
        values.put("orderId", String.valueOf(order.getOrderId()));
        values.put("orderDateTime", order.getOrderDate() != null ? order.getOrderDate().format(DATE_TIME) : "");
        values.put("totalAmount", formatPrice(order.getTotalAmount()));
        values.put("tickets", ticketsHtml);
        values.put("food", foodHtml);

        String subject = hasTickets && hasCombos
                ? "Xác nhận đặt vé và đồ ăn thành công - Cinesmart Cinema"
                : hasTickets
                ? "Xác nhận đặt vé thành công - Cinesmart Cinema"
                : "Xác nhận đơn hàng đồ ăn thành công - Cinesmart Cinema";
        return Optional.of(new BookingEmail(subject, renderer.render("booking.html", values), images));
    }

    private String buildTickets(Order order, Map<String, byte[]> images) {
        StringBuilder html = new StringBuilder();
        String orderDate = order.getOrderDate() != null ? order.getOrderDate().format(DATE) : "";

        Map<Long, List<Ticket>> ticketsByShowtime = order.getTickets().stream()
                .collect(Collectors.groupingBy(t -> t.getShowtime().getShowtimeId(), LinkedHashMap::new, Collectors.toList()));

        for (List<Ticket> tickets : ticketsByShowtime.values()) {
            Showtime showtime = tickets.get(0).getShowtime();
            Movie movie = showtime.getMovieVersion().getMovie();
            CinemaComplex cinema = showtime.getCinemaRoom().getCinemaComplex();
            String address = formatAddress(cinema.getAddress());
            String format = mapRoomType(showtime.getMovieVersion().getRoomType());
            List<String> seats = tickets.stream()
                    .map(t -> t.getSeat().getSeatRow() + t.getSeat().getSeatColumn())
                    .sorted()
                    .toList();
            String bookingId = String.format("%d-%d-%s",
                    order.getOrderId(), showtime.getShowtimeId(), showtime.getStartTime().format(BOOKING_ID_TIME));

            // Thứ tự key giống QR ở frontend: bookingId, orderId, movie, cinema, date, time, seats, format
            Map<String, Object> qrData = new LinkedHashMap<>();
            qrData.put("bookingId", bookingId);
            qrData.put("orderId", order.getOrderId().toString());
            qrData.put("movie", movie.getTitle());
            qrData.put("cinema", cinema.getName() + (address.isEmpty() ? "" : " (" + address + ")"));
            qrData.put("date", showtime.getStartTime().format(DATE));
            qrData.put("time", showtime.getStartTime().format(TIME));
            qrData.put("seats", seats);
            qrData.put("format", format);
            String cid = addImage(images, order, qrCodeGenerator.generatePng(qrData));

            BigDecimal price = tickets.stream().map(Ticket::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
            Map<String, String> values = new HashMap<>();
            values.put("movieTitle", escape(movie.getTitle()));
            values.put("cinema", escape(cinema.getName()) + (address.isEmpty() ? "" : " (" + escape(address) + ")"));
            values.put("date", showtime.getStartTime().format(DATE));
            values.put("time", showtime.getStartTime().format(TIME));
            values.put("format", format);
            values.put("seats", String.join(", ", seats));
            values.put("price", formatPrice(price));
            values.put("qrCid", cid);
            values.put("bookingId", bookingId);
            values.put("orderDate", orderDate);
            html.append(renderer.render("booking-ticket.html", values));
        }
        return html.toString();
    }

    private String buildFood(Order order, boolean hasTickets, Map<String, byte[]> images) {
        StringBuilder items = new StringBuilder();
        for (OrderCombo combo : order.getOrderCombos()) {
            FoodCombo food = combo.getFoodCombo();
            if (food == null) continue;
            BigDecimal total = food.getPrice().multiply(BigDecimal.valueOf(combo.getQuantity()));
            items.append("<div class=\"food-item\"><div class=\"food-name\">").append(escape(food.getName()))
                    .append("</div><div class=\"food-details\">Số lượng: ").append(combo.getQuantity())
                    .append(" | Đơn giá: ").append(formatPrice(food.getPrice()))
                    .append(" | Thành tiền: ").append(formatPrice(total))
                    .append("</div></div>\n");
        }

        String cinemaHtml = "";
        String qrHtml = "";
        // Đơn chỉ có đồ ăn: hiện cụm rạp và một QR cho cả đơn
        if (!hasTickets) {
            cinemaHtml = foodOnlyCinemaHtml(order);
            String cid = addImage(images, order, qrCodeGenerator.generatePng(foodOrderQrData(order)));
            qrHtml = "<div class=\"qr-section\" style=\"margin-top: 20px; padding-top: 20px; border-top: 2px dashed #ddd;\">"
                    + "<div class=\"qr-label\">Mã QR Code - Vui lòng quét tại rạp</div>"
                    + "<div class=\"qr-code\"><img src=\"cid:" + cid + "\" alt=\"QR Code\" /></div>"
                    + "<div class=\"booking-id\">Order ID: " + order.getOrderId() + "</div></div>";
        }

        return renderer.render("booking-food.html", Map.of("cinema", cinemaHtml, "items", items.toString(), "qr", qrHtml));
    }

    private String foodOnlyCinemaHtml(Order order) {
        if (order.getCinemaComplexId() == null) {
            return "";
        }
        try {
            return cinemaComplexRepository.findByComplexId(order.getCinemaComplexId())
                    .map(cinema -> "<div style=\"background-color: #fff; padding: 12px; margin-bottom: 12px; border-radius: 6px; "
                            + "border-left: 3px solid #fbbf24; box-shadow: 0 1px 3px rgba(0,0,0,0.08);\">"
                            + "<div style=\"font-weight: 600; color: #555; margin-bottom: 4px; font-size: 13px;\">Cụm rạp:</div>"
                            + "<div style=\"font-weight: 600; color: #333; font-size: 15px;\">" + escape(cinema.getName()) + "</div></div>")
                    .orElse("");
        } catch (Exception e) {
            log.warn("Error loading cinema complex for order {}: {}", order.getOrderId(), e.getMessage());
            return "";
        }
    }

    private static Map<String, Object> foodOrderQrData(Order order) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("orderId", order.getOrderId().toString());
        data.put("type", "FOOD_ORDER");
        data.put("orderDate", order.getOrderDate().format(DATE));
        data.put("totalAmount", order.getTotalAmount().toString());
        List<Map<String, Object>> foodItems = new ArrayList<>();
        for (OrderCombo combo : order.getOrderCombos()) {
            if (combo.getFoodCombo() == null) continue;
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("foodComboId", combo.getFoodCombo().getFoodComboId().toString());
            item.put("name", combo.getFoodCombo().getName());
            item.put("quantity", combo.getQuantity());
            item.put("price", combo.getFoodCombo().getPrice().toString());
            foodItems.add(item);
        }
        data.put("foodItems", foodItems);
        return data;
    }

    private static boolean hasCompleteTicketData(Ticket ticket) {
        Showtime showtime = ticket.getShowtime();
        return showtime != null
                && showtime.getMovieVersion() != null
                && showtime.getMovieVersion().getMovie() != null
                && showtime.getCinemaRoom() != null
                && showtime.getCinemaRoom().getCinemaComplex() != null;
    }

    private static String addImage(Map<String, byte[]> images, Order order, byte[] png) {
        String cid = "qr-code-" + order.getOrderId() + "-" + images.size();
        images.put(cid, png);
        return cid;
    }

    private static String formatAddress(Address address) {
        if (address == null) return "";
        return address.getProvince() != null
                ? address.getDescription() + ", " + address.getProvince()
                : address.getDescription();
    }

    static String formatPrice(BigDecimal price) {
        if (price == null) return "0 ₫";
        return price.setScale(0, RoundingMode.HALF_UP).toPlainString() + " ₫";
    }

    private static String mapRoomType(RoomType roomType) {
        if (roomType == null) return "2D";
        return roomType.name().replace("TYPE_", "");
    }
}
