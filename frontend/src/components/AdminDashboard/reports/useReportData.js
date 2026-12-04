import { useEffect } from 'react';
import { getAllOrdersAdmin } from '../../../services/customer';
import showtimeService from '../../../services/showtimeService';
import { userService } from '../../../services/userService';

export default function useReportData({ setLoading, cinemas, setOrders, setAllUsers, movies, setAllShowtimes }) {
  // Load orders from backend
  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      try {
        const ordersData = await getAllOrdersAdmin();
        console.log('Reports: Loaded orders from backend:', ordersData);

        // Map backend format to frontend format (same as BookingManagement)
        const mappedOrders = [];
        ordersData.forEach(order => {
          const hasTickets = order.items && order.items.length > 0;
          const hasCombos = order.combos && order.combos.length > 0;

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
                orderId: order.orderId, // Keep orderId for reference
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
                seats: seats,
                pricePerSeat: ticketGroup.length > 0 ? parseFloat(ticketGroup[0].price) || 0 : 0,
                ticketAmount: totalTicketPrice, // Amount from tickets only
                comboAmount: comboTotal, // Amount from combos only
                totalAmount: parseFloat(order.totalAmount) || totalAmount,
                combos: order.combos || [], // Store combos for food revenue calculation
                orderDate: order.orderDate || order.createdAt || new Date().toISOString(), // Store order date
                status: order.status || 'PAID', // Use status from backend
                paymentMethod: order.paymentMethod || 'UNKNOWN',
                isTopUp: order.isTopUp || false,
                refundAmount: order.refundAmount || 0
              });
            });
          } else if (hasCombos) {
            // Food-only order (no tickets)
            // Với đơn hàng chỉ có đồ ăn, lấy cinemaComplexId từ order entity (đã được lưu khi tạo order)
            const comboTotal = order.combos.reduce((sum, c) => sum + (parseFloat(c.price) * (c.quantity || 1) || 0), 0);

            // Lấy cinemaComplexId từ order (backend đã lưu khi tạo order)
            const orderCinemaComplexId = order.cinemaComplexId || null;

            mappedOrders.push({
              bookingId: order.orderId,
              orderId: order.orderId,
              orderType: 'FOOD_ONLY',
              user: {
                name: order.userName || 'N/A',
                email: order.userEmail || '',
                phone: order.userPhone || ''
              },
              movieId: null,
              movieTitle: null,
              cinemaComplexId: orderCinemaComplexId, // Lấy từ order entity (đã được lưu khi tạo order)
              cinemaName: orderCinemaComplexId ? (cinemas?.find(c => c.complexId === orderCinemaComplexId)?.name || null) : null,
              roomId: null,
              roomName: null,
              showtime: order.orderDate || order.createdAt || new Date().toISOString(), // Use order date for food-only orders
              seats: [],
              pricePerSeat: 0,
              ticketAmount: 0, // No tickets
              comboAmount: comboTotal, // Amount from combos only
              totalAmount: parseFloat(order.totalAmount) || comboTotal,
              combos: order.combos || [],
              orderDate: order.orderDate || order.createdAt || new Date().toISOString(),
              status: order.status || 'PAID',
              paymentMethod: order.paymentMethod || 'UNKNOWN',
              isTopUp: order.isTopUp || false,
              refundAmount: order.refundAmount || 0
            });
          }
        });

        console.log('Reports: Mapped orders:', mappedOrders);
        setOrders(mappedOrders);
      } catch (err) {
        console.error('Reports: Error loading orders:', err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  // Load users for tier statistics
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const result = await userService.getAllUsers({});
        if (result.success) {
          setAllUsers(result.data || []);
        }
      } catch (err) {
        console.error('Reports: Error loading users:', err);
      }
    };
    loadUsers();
  }, []);

  // Load all showtimes to check which movies are actually showing
  useEffect(() => {
    const loadShowtimes = async () => {
      if (!movies || movies.length === 0) return;

      try {
        // Check showtimes for the next 7 days to see which movies are actually showing
        const dates = [];
        for (let i = 0; i < 7; i++) {
          const date = new Date();
          date.setDate(date.getDate() + i);
          dates.push(date.toISOString().split('T')[0]);
        }

        const showtimesPromises = movies.flatMap(movie => 
          dates.map(async (date) => {
            try {
              const result = await showtimeService.getPublicShowtimes(movie.movieId, null, date);
              if (result.success && result.data) {
                return result.data.map(st => ({
                  ...st,
                  movieId: movie.movieId
                }));
              }
              return [];
            } catch {
              // Silently fail for individual requests
              return [];
            }
          })
        );

        const showtimesArrays = await Promise.all(showtimesPromises);
        const allShowtimesData = showtimesArrays.flat();
        setAllShowtimes(allShowtimesData);
      } catch (err) {
        console.error('Error loading showtimes:', err);
        setAllShowtimes([]);
      }
    };

    loadShowtimes();
  }, [movies]);


  return {
  };
}
