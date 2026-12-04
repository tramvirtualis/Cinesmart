import { useEffect } from 'react';
import { cinemaRoomService } from '../../services/cinemaRoomService';
import showtimeService from '../../services/showtimeService';

export default function useRoomLoader({ selectedShowtime, setLoadingRoom, setRoomError, generateSeats, setRoomData, setBookedSeatIds, setTemporarilySelectedSeats, selectedSeatsRef }) {
  // Load room and seats from database when showtime is selected
  useEffect(() => {
    const loadRoomAndSeats = async () => {
      if (!selectedShowtime || !selectedShowtime.roomId) {
        return;
      }

      setLoadingRoom(true);
      setRoomError(null);
      try {
        // Load room with seats
        const roomResult = await cinemaRoomService.getPublicRoomById(selectedShowtime.roomId);

        if (roomResult.success && roomResult.data) {
          // Map seats from database format to frontend format
          let mappedSeats = (roomResult.data.seats || []).map(seat => ({
            seatId: `${seat.seatRow}${seat.seatColumn}`, // Format: "A1", "B2", etc.
            row: seat.seatRow,
            column: seat.seatColumn,
            type: seat.type, // NORMAL, VIP, COUPLE
            status: true
          }));

          // Fallback: If no seats from DB but we have dimensions, generate them
          // This handles cases where seat data might be missing or failed to load on navigation
          if (mappedSeats.length === 0 && roomResult.data.rows > 0 && roomResult.data.cols > 0) {
            console.warn('[BookTicket] No seats from DB, generating based on dimensions');
            mappedSeats = generateSeats(roomResult.data.rows, roomResult.data.cols);
          }

          const mappedRoom = {
            roomId: roomResult.data.roomId,
            roomName: roomResult.data.roomName,
            roomType: cinemaRoomService.mapRoomTypeFromBackend(roomResult.data.roomType), // Map TYPE_2D -> 2D
            hasPanorama: roomResult.data.hasPanorama === true,
            cinemaComplexId: roomResult.data.cinemaComplexId,
            cinemaComplexName: roomResult.data.cinemaComplexName,
            rows: roomResult.data.rows,
            cols: roomResult.data.cols,
            seats: mappedSeats
          };

          setRoomData(mappedRoom);
        } else {
          const errorMsg = roomResult.error || 'Không thể tải thông tin phòng chiếu';
          console.error('[BookTicket] Failed to load room:', errorMsg);
          setRoomError(errorMsg);
        }

        // Load booked seats if showtimeId exists
        if (selectedShowtime.showtimeId && typeof selectedShowtime.showtimeId === 'number') {
          const bookedResult = await showtimeService.getBookedSeats(selectedShowtime.showtimeId);
          if (bookedResult.success && bookedResult.data) {
            setBookedSeatIds(new Set(bookedResult.data));
          }

          // Load currently selected seats (real-time status)
          try {
            const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
            const statusResponse = await fetch(`${apiBase}/public/seats/status?showtimeId=${selectedShowtime.showtimeId}`);
            const statusResult = await statusResponse.json();

            if (statusResult.success && statusResult.selectedSeats) {
              setTemporarilySelectedSeats(prev => {
                const newSet = new Set(prev);
                const currentUserSeats = selectedSeatsRef.current;

                statusResult.selectedSeats.forEach(seatId => {
                  // Only add if not selected by current user
                  if (!currentUserSeats.includes(seatId)) {
                    newSet.add(seatId);
                  }
                });
                return newSet;
              });
            }
          } catch (e) {
            console.error('[BookTicket] Error loading real-time seat status:', e);
          }
        }
      } catch (error) {
        console.error('[BookTicket] Error loading room and seats:', error);
        setRoomError(error.message || 'Có lỗi xảy ra khi tải thông tin phòng chiếu');
      } finally {
        setLoadingRoom(false);
      }
    };

    loadRoomAndSeats();
  }, [selectedShowtime]);


  return {
  };
}
