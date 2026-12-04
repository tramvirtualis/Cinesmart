package com.example.backend.controllers;

import com.example.backend.entities.User;
import com.example.backend.repositories.UserRepository;
import com.example.backend.services.SeatHoldService;
import com.example.backend.services.SeatHoldService.SeatUnavailableException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Giữ / bỏ giữ ghế. Owner lấy từ JWT nên client không thể giả mạo người giữ ghế.
 * Thay đổi được broadcast qua WebSocket /topic/seats bởi SeatHoldService.
 */
@RestController
@RequiredArgsConstructor
public class SeatHoldController {

    private final SeatHoldService seatHoldService;
    private final UserRepository userRepository;

    public record SeatHoldRequest(Long showtimeId, String seatId) {}

    @GetMapping("/api/public/seats/status")
    public ResponseEntity<?> getSeatStatus(@RequestParam Long showtimeId) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("selectedSeats", seatHoldService.getHeldSeatCodes(showtimeId));
        return ResponseEntity.ok(response);
    }

    @PostMapping("/api/seat-holds")
    public ResponseEntity<?> hold(@RequestBody SeatHoldRequest request, Authentication authentication) {
        User user = currentUser(authentication);
        if (user == null) {
            return error(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập để chọn ghế");
        }
        if (request.showtimeId() == null || request.seatId() == null || request.seatId().isBlank()) {
            return error(HttpStatus.BAD_REQUEST, "Thiếu showtimeId hoặc seatId");
        }
        try {
            seatHoldService.hold(request.showtimeId(), request.seatId(), user.getUserId());
            return ResponseEntity.ok(Map.of("success", true));
        } catch (SeatUnavailableException e) {
            return error(HttpStatus.CONFLICT, e.getMessage());
        } catch (IllegalArgumentException e) {
            return error(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    @DeleteMapping("/api/seat-holds")
    public ResponseEntity<?> release(@RequestParam Long showtimeId, @RequestParam String seatId,
                                     Authentication authentication) {
        User user = currentUser(authentication);
        if (user == null) {
            return error(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        }
        seatHoldService.release(showtimeId, seatId, user.getUserId());
        return ResponseEntity.ok(Map.of("success", true));
    }

    private User currentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        return userRepository.findByUsername(authentication.getName()).orElse(null);
    }

    private ResponseEntity<?> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("success", false, "message", message));
    }
}
