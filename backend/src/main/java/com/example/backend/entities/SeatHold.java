package com.example.backend.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Khóa giữ ghế tạm thời trong lúc user chọn ghế / thanh toán.
 * Unique (showtime_id, seat_code) đảm bảo mỗi ghế chỉ có một người giữ.
 */
@Entity
@Table(name = "seat_holds",
        uniqueConstraints = @UniqueConstraint(name = "uk_seat_hold_showtime_seat", columnNames = {"showtime_id", "seat_code"}),
        indexes = @Index(name = "idx_seat_hold_expires_at", columnList = "expires_at"))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeatHold {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long holdId;

    @Column(name = "showtime_id", nullable = false)
    private Long showtimeId;

    // Format giống frontend: "A1", "B12"
    @Column(name = "seat_code", nullable = false, length = 10)
    private String seatCode;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;
}
