package com.example.backend.services;

import com.example.backend.dtos.SeatStatusUpdate;
import com.example.backend.entities.SeatHold;
import com.example.backend.repositories.SeatHoldRepository;
import com.example.backend.repositories.TicketRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;

/**
 * Giữ ghế bằng khóa trong database (bảng seat_holds).
 * - Unique (showtime_id, seat_code) + SELECT ... FOR UPDATE chặn 2 người giữ cùng một ghế.
 * - Hold hết hạn sau seat-hold.minutes; khi tạo đơn được gia hạn bằng thời hạn thanh toán.
 * - WebSocket (/topic/seats) chỉ dùng để broadcast trạng thái, không quyết định ai giữ ghế.
 */
@Service
@Slf4j
public class SeatHoldService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final String TOPIC = "/topic/seats";

    private final SeatHoldRepository seatHoldRepository;
    private final TicketRepository ticketRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final TransactionTemplate requiresNewTx;

    @Value("${seat-hold.minutes:10}")
    private long holdMinutes;

    // Bằng Order.paymentExpiredAt để ghế không bị nhả khi user đang ở cổng thanh toán
    @Value("${seat-hold.order-minutes:15}")
    private long orderHoldMinutes;

    public SeatHoldService(SeatHoldRepository seatHoldRepository,
                           TicketRepository ticketRepository,
                           SimpMessagingTemplate messagingTemplate,
                           PlatformTransactionManager transactionManager) {
        this.seatHoldRepository = seatHoldRepository;
        this.ticketRepository = ticketRepository;
        this.messagingTemplate = messagingTemplate;
        this.requiresNewTx = new TransactionTemplate(transactionManager);
        this.requiresNewTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    public static class SeatUnavailableException extends IllegalStateException {
        public SeatUnavailableException(String message) {
            super(message);
        }
    }

    /** User chọn ghế. Ném SeatUnavailableException nếu ghế đã bán hoặc người khác đang giữ. */
    public void hold(Long showtimeId, String seatCode, Long userId) {
        if (isPaid(showtimeId, seatCode)) {
            throw new SeatUnavailableException("Ghế " + seatCode + " đã được bán.");
        }
        acquire(showtimeId, seatCode, userId, holdMinutes);
        broadcast(showtimeId, seatCode, "SELECTED");
    }

    /** User bỏ chọn ghế — chỉ xóa được hold của chính mình. */
    public void release(Long showtimeId, String seatCode, Long userId) {
        if (seatHoldRepository.deleteByOwner(showtimeId, seatCode, userId) > 0) {
            broadcast(showtimeId, seatCode, "DESELECTED");
        }
    }

    /**
     * Gọi khi tạo đơn: xác nhận user đang giữ các ghế (hoặc giữ lại nếu hold cũ đã hết hạn
     * mà chưa ai lấy), rồi gia hạn tới hết thời gian thanh toán.
     */
    public void claimForOrder(Long showtimeId, List<String> seatCodes, Long userId) {
        if (showtimeId == null || seatCodes == null || seatCodes.isEmpty()) {
            return;
        }
        for (String seatCode : seatCodes) {
            acquire(showtimeId, seatCode, userId, orderHoldMinutes);
        }
        broadcast(showtimeId, null, "SELECTED");
    }

    public HashSet<String> getHeldSeatCodes(Long showtimeId) {
        return new HashSet<>(seatHoldRepository.findActiveSeatCodes(showtimeId, now()));
    }

    @Scheduled(fixedRate = 30000)
    public void releaseExpiredHolds() {
        LocalDateTime now = now();
        List<Long> showtimeIds = seatHoldRepository.findShowtimeIdsWithExpiredHolds(now);
        if (showtimeIds.isEmpty()) {
            return;
        }
        int deleted = seatHoldRepository.deleteExpired(now);
        log.info("Released {} expired seat holds for showtimes {}", deleted, showtimeIds);
        showtimeIds.forEach(id -> broadcast(id, null, "BATCH_DESELECTED"));
    }

    private void acquire(Long showtimeId, String seatCode, Long userId, long minutes) {
        Boolean acquired;
        try {
            acquired = requiresNewTx.execute(status -> {
                LocalDateTime now = now();
                LocalDateTime newExpiry = now.plusMinutes(minutes);
                Optional<SeatHold> existing = seatHoldRepository.findForUpdate(showtimeId, seatCode);
                if (existing.isPresent()) {
                    SeatHold hold = existing.get();
                    boolean mine = hold.getUserId().equals(userId);
                    if (!mine && hold.getExpiresAt().isAfter(now)) {
                        return false;
                    }
                    hold.setUserId(userId);
                    // Không rút ngắn hold đã được gia hạn cho đơn hàng
                    if (!mine || hold.getExpiresAt().isBefore(newExpiry)) {
                        hold.setExpiresAt(newExpiry);
                    }
                    return true;
                }
                seatHoldRepository.saveAndFlush(SeatHold.builder()
                        .showtimeId(showtimeId)
                        .seatCode(seatCode)
                        .userId(userId)
                        .expiresAt(newExpiry)
                        .build());
                return true;
            });
        } catch (DataAccessException e) {
            // Hai request insert cùng lúc: request thua bị unique constraint / deadlock
            log.info("Seat {} of showtime {} taken concurrently: {}", seatCode, showtimeId, e.getMessage());
            acquired = false;
        }
        if (!Boolean.TRUE.equals(acquired)) {
            throw new SeatUnavailableException("Ghế " + seatCode + " đang được người khác giữ. Vui lòng chọn ghế khác.");
        }
    }

    private boolean isPaid(Long showtimeId, String seatCode) {
        String row;
        Integer column;
        try {
            row = seatCode.substring(0, 1);
            column = Integer.parseInt(seatCode.substring(1));
        } catch (RuntimeException e) {
            throw new IllegalArgumentException("Mã ghế không hợp lệ: " + seatCode);
        }
        return ticketRepository.existsPaidTicketBySeatPosition(showtimeId, row, column);
    }

    private void broadcast(Long showtimeId, String seatCode, String status) {
        messagingTemplate.convertAndSend(TOPIC,
                new SeatStatusUpdate(showtimeId, seatCode, status, getHeldSeatCodes(showtimeId), null));
    }

    private static LocalDateTime now() {
        return LocalDateTime.now(ZONE);
    }
}
