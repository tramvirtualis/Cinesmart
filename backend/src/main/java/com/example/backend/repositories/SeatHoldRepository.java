package com.example.backend.repositories;

import com.example.backend.entities.SeatHold;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SeatHoldRepository extends JpaRepository<SeatHold, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT h FROM SeatHold h WHERE h.showtimeId = :showtimeId AND h.seatCode = :seatCode")
    Optional<SeatHold> findForUpdate(@Param("showtimeId") Long showtimeId, @Param("seatCode") String seatCode);

    @Query("SELECT h.seatCode FROM SeatHold h WHERE h.showtimeId = :showtimeId AND h.expiresAt > :now")
    List<String> findActiveSeatCodes(@Param("showtimeId") Long showtimeId, @Param("now") LocalDateTime now);

    @Query("SELECT DISTINCT h.showtimeId FROM SeatHold h WHERE h.expiresAt <= :now")
    List<Long> findShowtimeIdsWithExpiredHolds(@Param("now") LocalDateTime now);

    @Modifying
    @Transactional
    @Query("DELETE FROM SeatHold h WHERE h.showtimeId = :showtimeId AND h.seatCode = :seatCode AND h.userId = :userId")
    int deleteByOwner(@Param("showtimeId") Long showtimeId, @Param("seatCode") String seatCode, @Param("userId") Long userId);

    @Modifying
    @Transactional
    @Query("DELETE FROM SeatHold h WHERE h.expiresAt <= :now")
    int deleteExpired(@Param("now") LocalDateTime now);
}
