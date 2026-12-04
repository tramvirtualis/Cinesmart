package com.example.backend.services.email;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class EmailTemplateRendererTest {

    private final EmailTemplateRenderer renderer = new EmailTemplateRenderer();

    @Test
    void rendersTopUpTemplateWithoutLeftoverPlaceholders() {
        String html = renderer.render("topup.html", Map.of(
                "amount", "100000 ₫",
                "userName", "Nguyen Van A",
                "paymentMethod", "MoMo",
                "transactionTime", "01/01/2026 10:00:00",
                "transactionRef", "TOPUP-1",
                "newBalance", "250000 ₫"));

        assertThat(html).contains("100000 ₫", "Nguyen Van A", "250000 ₫").doesNotContain("{{");
    }

    @Test
    void rendersBookingTemplateWithFragments() {
        String ticket = renderer.render("booking-ticket.html", Map.of(
                "movieTitle", "Movie", "cinema", "Cinema", "date", "01/01/2026", "time", "19:00",
                "format", "2D", "seats", "A1, A2", "price", "200000 ₫", "qrCid", "qr-code-1-0",
                "bookingId", "1-2-2026-01-01T19:00:00", "orderDate", "01/01/2026"));
        String html = renderer.render("booking.html", Map.of(
                "heading", "VÉ XEM PHIM", "orderId", "1", "orderDateTime", "01/01/2026 10:00",
                "totalAmount", "200000 ₫", "tickets", ticket, "food", ""));

        assertThat(html).contains("cid:qr-code-1-0", "A1, A2", "#1").doesNotContain("{{");
    }

    @Test
    void escapesHtml() {
        assertThat(EmailTemplateRenderer.escape("<b>\"x\" & 'y'</b>"))
                .isEqualTo("&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;");
    }
}
