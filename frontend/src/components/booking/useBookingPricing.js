import { useMemo } from 'react';

export default function useBookingPricing({ roomData, selectedShowtime, cinemas, bookedSeatIds, bookedSeats, selectedSeats, pricesData }) {
  // Get room for selected showtime - use database data if available
  const selectedRoom = useMemo(() => {
    if (roomData) return roomData; // Use data from database
    if (!selectedShowtime) return null;
    // Fallback to hardcoded data
    const cinema = cinemas.find(c => c.rooms.some(r => r.roomId === selectedShowtime.roomId));
    if (!cinema) return null;
    return cinema.rooms.find(r => r.roomId === selectedShowtime.roomId);
  }, [selectedShowtime, roomData]);

  // Get booked seats for selected showtime - use database data if available
  const bookedSeatsForShowtime = useMemo(() => {
    if (bookedSeatIds.size > 0) return bookedSeatIds; // Use data from database
    if (!selectedShowtime) return new Set();
    // Fallback to hardcoded data
    return new Set(
      bookedSeats
        .filter(bs => bs.showtimeId === selectedShowtime.showtimeId)
        .map(bs => bs.seatId)
    );
  }, [selectedShowtime, bookedSeatIds]);

  // Calculate total price - calculate price for each seat based on pricesData
  const totalPrice = useMemo(() => {
    if (!selectedRoom || !selectedShowtime || selectedSeats.length === 0 || pricesData.length === 0) return 0;

    // Check if showtime is weekend (Saturday = 6, Sunday = 7)
    const showtimeDate = new Date(selectedShowtime.startTime);
    const dayOfWeek = showtimeDate.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    return selectedSeats.reduce((total, seatId) => {
      const seat = selectedRoom.seats.find(s => s.seatId === seatId);
      if (!seat) return total;

      // Find price from pricesData for this roomType + seatType combination
      const priceRecord = pricesData.find(p =>
        p.roomType === selectedRoom.roomType && p.seatType === seat.type
      );

      if (priceRecord) {
        // Apply 30% increase for weekend
        const basePrice = priceRecord.price;
        const adjustedPrice = isWeekend ? basePrice * 1.3 : basePrice;
        return total + adjustedPrice;
      }

      return total;
    }, 0);
  }, [selectedRoom, selectedSeats, selectedShowtime, pricesData]);

  const baseTotalPrice = useMemo(() => {
    if (!selectedRoom || !selectedShowtime || selectedSeats.length === 0 || pricesData.length === 0) return 0;

    return selectedSeats.reduce((total, seatId) => {
      const seat = selectedRoom.seats.find(s => s.seatId === seatId);
      if (!seat) return total;

      const priceRecord = pricesData.find(p =>
        p.roomType === selectedRoom.roomType && p.seatType === seat.type
      );

      return total + (priceRecord?.price || 0);
    }, 0);
  }, [selectedRoom, selectedSeats, selectedShowtime, pricesData]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };


  return {
    selectedRoom,
    bookedSeatsForShowtime,
    totalPrice,
    baseTotalPrice,
    formatPrice,
  };
}
