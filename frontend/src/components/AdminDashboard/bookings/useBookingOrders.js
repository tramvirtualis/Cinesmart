import { useEffect } from 'react';
import { getAllOrdersAdmin } from '../../../services/customer';

export default function useBookingOrders({ setLoading, setError, cinemasList, setOrders, onOrdersChange, refreshTrigger }) {
  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const ordersData = await getAllOrdersAdmin();
        console.log('Loaded orders from backend:', ordersData);

        // Map backend format to frontend format
        // Backend returns OrderResponseDTO with items (tickets) array and combos (food) array
        // Frontend expects one booking per ticket group OR one booking for food-only orders
        const mappedOrders = [];
        ordersData.forEach(order => {
          // Kiểm tra kỹ: items phải là array và có phần tử
          const hasTickets = Array.isArray(order.items) && order.items.length > 0;
          const hasCombos = Array.isArray(order.combos) && order.combos.length > 0;

          // Đảm bảo: Nếu có tickets, luôn là TICKET, không bao giờ là FOOD_ONLY
          if (hasTickets) {
            // Group tickets by showtime to create booking records
            const ticketsByShowtime = {};
            order.items.forEach(item => {
              const key = `${item.showtimeStart}_${item.cinemaComplexId}_${item.roomId}`;
              if (!ticketsByShowtime[key]) {
                ticketsByShowtime[key] = [];
              }
              ticketsByShowtime[key].push(item);
            });

            // Create a booking record for each showtime group
            Object.values(ticketsByShowtime).forEach(ticketGroup => {
              const firstTicket = ticketGroup[0];
              const seats = ticketGroup.map(t => t.seatId);
              const totalTicketPrice = ticketGroup.reduce((sum, t) => sum + (parseFloat(t.price) || 0), 0);

              // Calculate total including combos
              const comboTotal = order.combos ? order.combos.reduce((sum, c) => sum + (parseFloat(c.price) * (c.quantity || 1) || 0), 0) : 0;
              const totalAmount = totalTicketPrice + comboTotal;

              mappedOrders.push({
                bookingId: order.orderId,
                orderType: 'TICKET', // TICKET or FOOD_ONLY
                user: {
                  name: order.userName || 'N/A',
                  email: order.userEmail || '',
                  phone: order.userPhone || ''
                },
                movieId: firstTicket.movieId,
                movieTitle: firstTicket.movieTitle,
                cinemaComplexId: firstTicket.cinemaComplexId,
                cinemaName: firstTicket.cinemaComplexName,
                roomId: firstTicket.roomId,
                roomName: firstTicket.roomName,
                showtime: firstTicket.showtimeStart,
                showtimeId: firstTicket.showtimeId, // For QR code
                roomType: firstTicket.roomType, // For QR code (2D, 3D, etc.)
                seats: seats,
                pricePerSeat: ticketGroup.length > 0 ? parseFloat(ticketGroup[0].price) || 0 : 0,
                totalAmount: parseFloat(order.totalAmount) || totalAmount,
                status: order.status || 'PAID',
                paymentMethod: order.paymentMethod || 'UNKNOWN',
                combos: order.combos || [],
                orderDate: order.orderDate // For food-only QR code
              });
            });
          } else if (hasCombos) {
            // Food-only order (no tickets)
            const comboTotal = order.combos.reduce((sum, c) => sum + (parseFloat(c.price) * (c.quantity || 1) || 0), 0);

            // Lấy cinemaComplexId từ order (backend đã map)
            const cinemaComplexId = order.cinemaComplexId || null;
            // Tìm tên cụm rạp từ danh sách
            const cinema = cinemasList.find(c => c.complexId === cinemaComplexId);
            const cinemaName = cinema ? cinema.name : null;

            mappedOrders.push({
              bookingId: order.orderId,
              orderType: 'FOOD_ONLY',
              user: {
                name: order.userName || 'N/A',
                email: order.userEmail || '',
                phone: order.userPhone || ''
              },
              movieId: null,
              movieTitle: null,
              cinemaComplexId: cinemaComplexId,
              cinemaName: cinemaName,
              roomId: null,
              roomName: null,
              showtime: order.orderDate, // Use order date for food-only orders
              seats: [],
              pricePerSeat: 0,
              totalAmount: parseFloat(order.totalAmount) || comboTotal,
              status: order.status || 'PAID',
              paymentMethod: order.paymentMethod || 'UNKNOWN',
              combos: order.combos || [],
              orderDate: order.orderDate // For food-only QR code
            });
          }
        });

        // Validation: Đảm bảo không có đơn hàng FOOD_ONLY nhưng lại có thông tin vé
        // Nếu phát hiện, tự động sửa lại orderType thành TICKET
        // LƯU Ý: cinemaComplexId và cinemaName có thể có ở đơn đồ ăn (food-only orders), không phải là thông tin vé
        mappedOrders.forEach(order => {
          if (order.orderType === 'FOOD_ONLY') {
            // Kiểm tra xem có thông tin vé không (KHÔNG bao gồm cinemaComplexId/cinemaName vì đơn đồ ăn cũng có)
            if (order.movieId || order.movieTitle || (order.seats && order.seats.length > 0) ||
              order.showtimeId || order.roomId || order.roomName) {
              console.warn('Found FOOD_ONLY order with ticket info, fixing orderType to TICKET:', order.bookingId);
              order.orderType = 'TICKET';
            }
          }
        });

        console.log('Mapped orders:', mappedOrders);
        console.log('Total mapped orders:', mappedOrders.length);
        setOrders(mappedOrders);
        if (onOrdersChange) onOrdersChange(mappedOrders);
      } catch (err) {
        console.error('Error loading orders:', err);
        setError(err.message || 'Không thể tải danh sách đơn hàng');
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [onOrdersChange, refreshTrigger]);

  return {
  };
}
