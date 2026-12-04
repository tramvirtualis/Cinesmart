import { useEffect } from 'react';
import { websocketService } from '../../services/websocketService';
import { seatHoldService } from '../../services/seatHoldService';

export default function useSeatRealtime({ selectedSeatsRef, selectedSeats, setTemporarilySelectedSeats, selectedShowtime, setSelectedSeats, websocketSubscribedRef, isNavigatingToCheckoutRef }) {
  // Update ref when selectedSeats changes
  useEffect(() => {
    selectedSeatsRef.current = selectedSeats;
  }, [selectedSeats]);

  // Clear temporarily selected seats when component mounts or showtime changes
  // Và restore selectedSeats từ pendingBooking nếu quay lại từ checkout
  useEffect(() => {
    // Clear temporarily selected seats khi mount lại hoặc showtime thay đổi
    setTemporarilySelectedSeats(new Set());

    // Restore selectedSeats từ pendingBooking nếu có (khi user quay lại từ checkout)
    if (selectedShowtime?.showtimeId) {
      try {
        const savedBooking = localStorage.getItem('pendingBooking');
        if (savedBooking) {
          const booking = JSON.parse(savedBooking);
          // Chỉ restore nếu showtimeId khớp
          const bookingShowtimeId = booking.showtimeId || booking.showtime?.showtimeId;
          if (bookingShowtimeId === selectedShowtime.showtimeId && booking.seats && Array.isArray(booking.seats) && booking.seats.length > 0) {
            setSelectedSeats(booking.seats);

            // Giữ lại các ghế này ở backend; ghế nào đã bị người khác lấy thì bỏ khỏi lựa chọn
            const showtimeId = selectedShowtime.showtimeId;
            booking.seats.forEach(async (seatId) => {
              const result = await seatHoldService.hold(showtimeId, seatId);
              if (!result.success) {
                setSelectedSeats(prev => prev.filter(id => id !== seatId));
              }
            });
          }
        }
      } catch (e) {
        console.error('[BookTicket] Error restoring selectedSeats:', e);
      }
    }
  }, [selectedShowtime?.showtimeId]);

  // WebSocket connection for real-time seat selection
  useEffect(() => {
    if (!selectedShowtime?.showtimeId) return;

    const showtimeId = selectedShowtime.showtimeId;

    // Connect WebSocket if not connected
    if (!websocketService.getConnectionStatus()) {
      websocketService.connectForSeats();
    }

    // Wait for connection and then subscribe
    const setupSubscription = () => {
      if (websocketService.getConnectionStatus()) {
        if (!websocketSubscribedRef.current) {
          websocketService.subscribeToSeats(showtimeId, (update) => {


            // Handle batch deselect (timeout or disconnect) - sync with server state
            if (update.status === 'BATCH_DESELECTED' && update.selectedSeats) {
              // Remove any seats from user's selection that are not in server's list
              setSelectedSeats(prev => {
                const serverSeatsSet = new Set(update.selectedSeats);
                const filtered = prev.filter(seatId => serverSeatsSet.has(seatId));
                return filtered;
              });

              // Update temporarily selected seats (seats selected by others)
              setTemporarilySelectedSeats(() => {
                const newSet = new Set();
                update.selectedSeats.forEach(seatId => {
                  if (!selectedSeatsRef.current.includes(seatId)) {
                    newSet.add(seatId);
                  }
                });
                return newSet;
              });
              return;
            }

            // Update temporarily selected seats based on server state
            setTemporarilySelectedSeats(prev => {
              const newSet = new Set();

              // Handle individual updates
              if (update.selectedSeats && Array.isArray(update.selectedSeats)) {
                // Use server's complete list of selected seats
                update.selectedSeats.forEach(seatId => {
                  // Only add seats that are not selected by this user
                  if (!selectedSeatsRef.current.includes(seatId)) {
                    newSet.add(seatId);
                  }
                });
              } else {
                // Fallback: update based on status
                const currentSet = new Set(prev);
                if (update.status === 'SELECTED' && update.seatId) {
                  if (!selectedSeatsRef.current.includes(update.seatId)) {
                    currentSet.add(update.seatId);
                  }
                } else if (update.status === 'DESELECTED' && update.seatId) {
                  currentSet.delete(update.seatId);
                }
                return currentSet;
              }

              return newSet;
            });
          });

          websocketSubscribedRef.current = true;
        }
      } else {
        // Retry after a short delay
        setTimeout(setupSubscription, 500);
      }
    };

    // Wait a bit for connection to establish
    const timeoutId = setTimeout(setupSubscription, 1000);

    // Cleanup function - gửi DESELECT cho tất cả ghế đã chọn khi rời trang (trừ khi đi đến checkout)
    return () => {
      clearTimeout(timeoutId);

      // Chỉ gửi DESELECT nếu KHÔNG đang navigate đến checkout
      const currentSelectedSeats = selectedSeatsRef.current;
      if (currentSelectedSeats && currentSelectedSeats.length > 0 && showtimeId && !isNavigatingToCheckoutRef.current) {
        currentSelectedSeats.forEach(seatId => {
          seatHoldService.release(showtimeId, seatId);
        });
        // Clear selectedSeats khi rời trang (không phải đi đến checkout)
        setSelectedSeats([]);
        // Clear pendingBooking khi rời trang (không phải đi đến checkout)
        localStorage.removeItem('pendingBooking');
      }

      // Reset flag sau khi cleanup
      isNavigatingToCheckoutRef.current = false;

      // Clear temporarily selected seats
      setTemporarilySelectedSeats(new Set());

      if (websocketSubscribedRef.current && showtimeId) {
        websocketService.unsubscribeFromSeats(showtimeId);
        websocketSubscribedRef.current = false;
      }
    };
  }, [selectedShowtime]);


  return {
  };
}
