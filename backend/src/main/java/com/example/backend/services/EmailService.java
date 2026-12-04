package com.example.backend.services;

import com.example.backend.entities.Order;
import com.example.backend.services.email.BookingEmailBuilder;
import com.example.backend.services.email.BookingEmailBuilder.BookingEmail;
import com.example.backend.services.email.EmailTemplateRenderer;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import static com.example.backend.services.email.EmailTemplateRenderer.escape;

/**
 * Gửi email: OTP (text), xác nhận đơn hàng và nạp tiền (HTML từ resources/email-templates).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private static final long DUPLICATE_BOOKING_EMAIL_MS = 5 * 60 * 1000;

    private final JavaMailSender mailSender;
    private final BookingEmailBuilder bookingEmailBuilder;
    private final EmailTemplateRenderer templateRenderer;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // orderId -> thời điểm gửi gần nhất, tránh gửi trùng khi callback/IPN/status check cùng chạy
    private final Map<Long, Long> sentBookingEmails = new ConcurrentHashMap<>();

    /**
     * Gửi OTP cho đăng ký tài khoản
     */
    public void sendOtpEmail(String toEmail, String otpCode) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Mã OTP đăng ký tài khoản Cinesmart");
            message.setText(buildOtpEmailContent(otpCode));
            
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Không thể gửi email OTP: " + e.getMessage());
        }
    }
    
    /**
     * Gửi OTP cho quên mật khẩu
     */
    public void sendForgotPasswordOtpEmail(String toEmail, String otpCode) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Mã OTP đặt lại mật khẩu Cinesmart");
            message.setText(buildForgotPasswordOtpContent(otpCode));
            
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Không thể gửi email OTP: " + e.getMessage());
        }
    }
    
    /**
     * Gửi OTP cho quên mã PIN
     */
    public void sendForgotPinOtpEmail(String toEmail, String otpCode) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Mã OTP đặt lại mã PIN Cinesmart");
            message.setText(buildForgotPinOtpContent(otpCode));
            
            mailSender.send(message);
        } catch (Exception e) {
            throw new RuntimeException("Không thể gửi email OTP: " + e.getMessage());
        }
    }
    
    /**
     * Xác nhận đặt lại mật khẩu thành công
     */
    public void sendPasswordResetConfirmationEmail(String toEmail) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Mật khẩu của bạn đã được đặt lại thành công");
            message.setText(buildPasswordResetConfirmationContent());
            
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Không thể gửi email xác nhận: {}", e.getMessage());
        }
    }
    
    private String buildOtpEmailContent(String otpCode) {
        return String.format("""
                Xin chào,
                
                Mã OTP của bạn để đăng ký tài khoản Cinesmart là: %s
                
                Mã OTP này có hiệu lực trong 5 phút.
                
                Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.
                
                Trân trọng,
                Đội ngũ Cinesmart
                """, otpCode);
    }
    
    private String buildForgotPasswordOtpContent(String otpCode) {
        return String.format("""
                Xin chào,
                
                Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản Cinesmart của mình.
                
                Mã OTP của bạn là: %s
                
                Mã OTP này có hiệu lực trong 5 phút.
                
                Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này và mật khẩu của bạn sẽ không thay đổi.
                
                Trân trọng,
                Đội ngũ Cinesmart
                """, otpCode);
    }
    
    private String buildPasswordResetConfirmationContent() {
        return """
                Xin chào,
                
                Mật khẩu cho tài khoản Cinesmart của bạn đã được đặt lại thành công.
                
                Nếu bạn không thực hiện thay đổi này, vui lòng liên hệ với chúng tôi ngay lập tức để bảo mật tài khoản của bạn.
                
                Trân trọng,
                Đội ngũ Cinesmart
                """;
    }
    
    private String buildForgotPinOtpContent(String otpCode) {
        return String.format("""
                Xin chào,
                
                Bạn đã yêu cầu đặt lại mã PIN cho ví Cinesmart của mình.
                
                Mã OTP của bạn là: %s
                
                Mã OTP này có hiệu lực trong 5 phút.
                
                Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này và mã PIN của bạn sẽ không thay đổi.
                
                Trân trọng,
                Đội ngũ Cinesmart
                """, otpCode);
    }

    /**
     * Gửi email xác nhận đơn hàng (vé, đồ ăn, hoặc cả hai) kèm QR code.
     * Không gửi lại cho cùng một đơn trong vòng 5 phút.
     */
    public void sendBookingConfirmationEmail(Order order) {
        // Đánh dấu trước khi gửi để chặn request song song
        synchronized (sentBookingEmails) {
            long now = System.currentTimeMillis();
            Long previous = sentBookingEmails.get(order.getOrderId());
            if (previous != null && now - previous < DUPLICATE_BOOKING_EMAIL_MS) {
                return;
            }
            sentBookingEmails.put(order.getOrderId(), now);
        }

        try {
            if (order.getUser() == null || order.getUser().getEmail() == null || order.getUser().getEmail().isEmpty()) {
                return;
            }
            Optional<BookingEmail> email = bookingEmailBuilder.build(order);
            if (email.isEmpty()) {
                return;
            }
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(order.getUser().getEmail());
            helper.setSubject(email.get().subject());
            helper.setText(email.get().html(), true);
            for (Map.Entry<String, byte[]> image : email.get().inlineImages().entrySet()) {
                if (image.getValue().length > 0) {
                    helper.addInline(image.getKey(), new ByteArrayResource(image.getValue()), "image/png");
                }
            }
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Error sending booking email for order {}", order.getOrderId(), e);
        }
    }

    /**
     * Gửi email xác nhận nạp tiền thành công vào ví Cinesmart.
     */
    public void sendTopUpConfirmationEmail(String toEmail, String userName, BigDecimal amount,
                                           BigDecimal newBalance, String transactionRef,
                                           LocalDateTime transactionTime, String paymentMethod) {
        try {
            Map<String, String> values = new HashMap<>();
            values.put("amount", formatPrice(amount));
            values.put("userName", escape(userName != null ? userName : "Khách hàng"));
            values.put("paymentMethod", escape(paymentMethod != null ? paymentMethod : "Chưa xác định"));
            values.put("transactionTime", transactionTime != null
                    ? transactionTime.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss"))
                    : "");
            values.put("transactionRef", escape(transactionRef));
            values.put("newBalance", formatPrice(newBalance));

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Nạp tiền thành công vào Ví Cinesmart - Cinesmart Cinema");
            helper.setText(templateRenderer.render("topup.html", values), true);
            mailSender.send(message);
            log.info("Top-up confirmation email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Error sending top-up confirmation email to {}", toEmail, e);
        }
    }

    private static String formatPrice(BigDecimal price) {
        if (price == null) return "0 ₫";
        return price.setScale(0, RoundingMode.HALF_UP).toPlainString() + " ₫";
    }
}
