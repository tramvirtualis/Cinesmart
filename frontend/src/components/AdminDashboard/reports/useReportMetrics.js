import { useMemo } from 'react';

export default function useReportMetrics({ timeRange, orders, selectedCinema, movies, cinemas, allUsers, users, TIER_CONFIG }) {
  // Calculate date range based on timeRange
  const dateRange = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    switch (timeRange) {
      case '7':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90':
        startDate.setDate(endDate.getDate() - 90);
        break;
      default:
        startDate.setFullYear(2020);
    }
    return { startDate, endDate };
  }, [timeRange]);

  // Filter orders based on filters
  const filteredOrders = useMemo(() => {
    return (orders || []).filter(order => {
      // Filter by payment method: chỉ tính VNPAY, MOMO, ZALOPAY (không tính WALLET trừ khi là top-up)
      const paymentMethod = order.paymentMethod?.toUpperCase();
      const isTopUp = order.isTopUp === true;
      const isWalletPayment = paymentMethod === 'WALLET';

      // Nếu là thanh toán bằng ví và không phải top-up, không tính
      if (isWalletPayment && !isTopUp) {
        return false;
      }

      // Tính các orders thanh toán bằng VNPAY, MOMO, ZALOPAY
      // Và các orders top-up (nạp tiền vào ví)

      // Use orderDate if available, otherwise use showtime
      const orderDate = order.orderDate ? new Date(order.orderDate) : new Date(order.showtime);
      if (orderDate < dateRange.startDate || orderDate > dateRange.endDate) return false;

      // Apply cinema filter for both ticket orders and food-only orders
      // Food-only orders also have cinemaComplexId (stored when order was created)
      if (selectedCinema !== 'all') {
        if (!order.cinemaComplexId || order.cinemaComplexId !== Number(selectedCinema)) {
          return false;
        }
      }

      return true;
    });
  }, [orders, dateRange, selectedCinema]);

  // Summary Statistics
  const summaryStats = useMemo(() => {
    // Calculate revenue - use totalAmount from orders
    // Group by orderId to avoid double counting (one order can have multiple booking records)
    const uniqueOrders = new Map();
    filteredOrders.forEach(order => {
      const orderId = order.orderId || order.bookingId;
      if (!uniqueOrders.has(orderId)) {
        // Tính doanh thu: nếu order bị CANCELLED, trừ đi refundAmount
        let netAmount = order.totalAmount || 0;
        if (order.status === 'CANCELLED' && order.refundAmount) {
          netAmount = netAmount - (parseFloat(order.refundAmount) || 0);
        }

        uniqueOrders.set(orderId, {
          totalAmount: netAmount,
          ticketCount: order.seats?.length || 0
        });
      } else {
        // If order already exists, only add tickets (revenue already counted)
        uniqueOrders.get(orderId).ticketCount += order.seats?.length || 0;
      }
    });

    const totalRevenue = Array.from(uniqueOrders.values()).reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = uniqueOrders.size; // Số lượng đơn hàng unique

    return {
      totalRevenue,
      totalOrders
    };
  }, [filteredOrders]);

  // Revenue by Movie - CHỈ tính các đơn hàng có vé phim (không tính đơn hàng chỉ có đồ ăn)
  const revenueByMovie = useMemo(() => {
    const movieRevenue = {};
    filteredOrders.forEach(order => {
      // Bỏ qua đơn hàng chỉ có đồ ăn (không có vé phim)
      if (order.orderType === 'FOOD_ONLY' || !order.movieId || !order.seats || order.seats.length === 0) {
        return;
      }

      const movieId = order.movieId;
      const movieTitle = order.movieTitle || movies.find(m => m.movieId === movieId)?.title || 'Unknown';
      if (!movieRevenue[movieId]) {
        movieRevenue[movieId] = { movieId, title: movieTitle, revenue: 0, tickets: 0 };
      }
      // CHỈ tính doanh thu từ vé phim (ticketAmount), KHÔNG tính doanh thu từ đồ ăn
      // Nếu order bị CANCELLED, trừ đi refundAmount tương ứng với ticketAmount
      let ticketRevenue = order.ticketAmount || 0;
      if (order.status === 'CANCELLED' && order.refundAmount) {
        // Tính tỷ lệ refund cho ticketAmount (nếu có comboAmount, chỉ refund phần ticket)
        const totalAmount = order.totalAmount || 0;
        if (totalAmount > 0) {
          const ticketRatio = ticketRevenue / totalAmount;
          ticketRevenue = ticketRevenue - (parseFloat(order.refundAmount) || 0) * ticketRatio;
        } else {
          ticketRevenue = ticketRevenue - (parseFloat(order.refundAmount) || 0);
        }
      }
      movieRevenue[movieId].revenue += Math.max(0, ticketRevenue);
      movieRevenue[movieId].tickets += order.seats?.length || 0;
    });
    return Object.values(movieRevenue).sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders, movies]);

  // Revenue by Cinema - Aggregate by unique orderId to avoid double counting
  const revenueByCinema = useMemo(() => {
    console.log('Calculating revenueByCinema from filteredOrders:', filteredOrders.length);
    const cinemaRevenue = {};

    // Group orders by unique (cinemaId, orderId) pair to avoid double counting
    // Each order can have multiple booking records (one per showtime), but we only count the order once per cinema
    const uniqueOrdersByCinema = {};

    filteredOrders.forEach(order => {
      const cinemaId = order.cinemaComplexId;
      const orderId = order.orderId;

      if (!orderId || !cinemaId) {
        console.warn('Order missing orderId or cinemaId:', order);
        return;
      }

      // Create a unique key for this (cinema, order) pair
      const key = `${cinemaId}_${orderId}`;

      // Only process each order once per cinema
      // If already exists, add tickets (since one order can have multiple showtimes)
      if (!uniqueOrdersByCinema[key]) {
        // Tính doanh thu: nếu order bị CANCELLED, trừ đi refundAmount
        let netAmount = order.totalAmount || 0;
        if (order.status === 'CANCELLED' && order.refundAmount) {
          netAmount = netAmount - (parseFloat(order.refundAmount) || 0);
        }

        uniqueOrdersByCinema[key] = {
          cinemaId: Number(cinemaId),
          orderId: orderId,
          totalAmount: netAmount,
          ticketCount: order.seats?.length || 0,
          cinemaName: order.cinemaName
        };
      } else {
        // Add tickets from this showtime to the total (for orders with multiple showtimes)
        uniqueOrdersByCinema[key].ticketCount += order.seats?.length || 0;
      }
    });

    // Aggregate revenue by cinema
    Object.values(uniqueOrdersByCinema).forEach(order => {
      const cinemaId = order.cinemaId;

      if (!cinemaRevenue[cinemaId]) {
        const cinemaName = cinemas.find(c => c.complexId === cinemaId)?.name || 
                          order.cinemaName || 
                          `Rạp #${cinemaId}`;
        cinemaRevenue[cinemaId] = {
          cinemaId: cinemaId,
          name: cinemaName,
          revenue: 0,
          tickets: 0
        };
      }

      // Sum up revenue and tickets for this cinema
      // Note: refundAmount đã được xử lý ở uniqueOrdersByCinema
      cinemaRevenue[cinemaId].revenue += order.totalAmount || 0;
      cinemaRevenue[cinemaId].tickets += order.ticketCount || 0;
    });

    // Only return cinemas with revenue > 0
    const result = Object.values(cinemaRevenue)
      .filter(c => c.revenue > 0)
      .sort((a, b) => b.revenue - a.revenue);
    console.log('revenueByCinema result:', result);
    console.log('Unique orders processed:', Object.keys(uniqueOrdersByCinema).length);
    console.log('Cinemas found:', result.length);
    return result;
  }, [filteredOrders, cinemas]);

  // Daily Revenue (last 30 days)
  const dailyRevenue = useMemo(() => {
    const daily = {};
    const days = [];
    const daysCount = timeRange === '7' ? 7 : timeRange === '90' ? 90 : timeRange === 'all' ? 365 : 30;

    for (let i = daysCount - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dateStr = date.toISOString().split('T')[0];
      daily[dateStr] = { revenue: 0, orderIds: new Set() };
      days.push({
        date: dateStr,
        displayDate: date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
        revenue: 0
      });
    }

    // Group orders by orderId to avoid double counting
    const ordersByDate = {};
    filteredOrders.forEach(order => {
      // Use orderDate if available, otherwise use showtime
      const orderDate = order.orderDate ? new Date(order.orderDate) : new Date(order.showtime);
      orderDate.setHours(0, 0, 0, 0);
      const dateStr = orderDate.toISOString().split('T')[0];
      const orderId = order.orderId || order.bookingId;

      if (daily[dateStr]) {
        if (!ordersByDate[dateStr]) {
          ordersByDate[dateStr] = {};
        }
        // Only count each order once per day
        if (!ordersByDate[dateStr][orderId]) {
          // Tính doanh thu: nếu order bị CANCELLED, trừ đi refundAmount
          let netAmount = order.totalAmount || 0;
          if (order.status === 'CANCELLED' && order.refundAmount) {
            netAmount = netAmount - (parseFloat(order.refundAmount) || 0);
          }
          ordersByDate[dateStr][orderId] = netAmount;
          daily[dateStr].revenue += netAmount;
        }
      }
    });

    return days.map(d => ({ ...d, revenue: daily[d.date]?.revenue || 0 }));
  }, [filteredOrders, timeRange]);

  // Top 5 Movies by Ticket Count
  const top5Movies = useMemo(() => {
    return revenueByMovie
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 5)
      .map((movie, idx) => ({ ...movie, rank: idx + 1 }));
  }, [revenueByMovie]);

  // Cinema Performance (for pie chart)
  const cinemaPerformance = useMemo(() => {
    const result = revenueByCinema.slice(0, 5).map(c => ({
      name: c.name,
      value: c.revenue
    }));
    console.log('cinemaPerformance for pie chart:', result);
    return result;
  }, [revenueByCinema]);

  // Food Combo Sales - Calculate from actual orders
  const foodComboSales = useMemo(() => {
    console.log('Calculating foodComboSales from filteredOrders:', filteredOrders.length);
    const comboStats = {};
    const processedOrderIds = new Set(); // Track processed orders to avoid double counting

    // Aggregate combo sales from all orders
    filteredOrders.forEach(order => {
      const orderId = order.orderId;

      // Only process each order once to avoid double counting
      // (since one order can have multiple booking records for different showtimes)
      if (!orderId || processedOrderIds.has(orderId)) {
        return;
      }
      processedOrderIds.add(orderId);

      // Process combos from this order
      if (order.combos && Array.isArray(order.combos) && order.combos.length > 0) {
        order.combos.forEach(combo => {
          const comboId = combo.comboId || combo.comboName;
          const comboName = combo.comboName || `Combo #${comboId}`;
          const quantity = combo.quantity || 1;
          const price = parseFloat(combo.price) || 0;
          const revenue = price * quantity;

          if (!comboStats[comboId]) {
            comboStats[comboId] = {
              id: comboId,
              name: comboName,
              quantity: 0,
              revenue: 0
            };
          }

          comboStats[comboId].quantity += quantity;
          comboStats[comboId].revenue += revenue;
        });
      }
    });

    const result = Object.values(comboStats).sort((a, b) => b.revenue - a.revenue);
    console.log('foodComboSales result:', result);
    return result;
  }, [filteredOrders]);

  // Peak Hours Analysis
  const peakHours = useMemo(() => {
    const hourRevenue = {};
    for (let i = 0; i < 24; i++) {
      hourRevenue[i] = 0;
    }

    filteredOrders.forEach(order => {
      const hour = new Date(order.showtime).getHours();
      hourRevenue[hour] += order.totalAmount || 0;
    });

    return Object.entries(hourRevenue)
      .map(([hour, revenue]) => ({
        hour: `${hour}:00`,
        revenue
      }))
      .filter(h => h.revenue > 0);
  }, [filteredOrders]);

  // Member tier distribution (customers only)
  const tierDistribution = useMemo(() => {
    const customerList = (allUsers.length > 0 ? allUsers : users || []).filter(u => u.role === 'USER');
    const counts = { MEMBER: 0, SILVER: 0, GOLD: 0, PLATINUM: 0 };

    customerList.forEach(customer => {
      const tier = customer.tier || 'MEMBER';
      if (counts[tier] !== undefined) {
        counts[tier]++;
      } else {
        counts.MEMBER++;
      }
    });

    const totalCustomers = customerList.length;

    return TIER_CONFIG.map(tier => ({
      ...tier,
      count: counts[tier.key] || 0,
      sharePercent: totalCustomers > 0 ? ((counts[tier.key] || 0) / totalCustomers) * 100 : 0,
      value: counts[tier.key] || 0,
    }));
  }, [allUsers, users]);

  const totalCustomers = useMemo(() => {
    return tierDistribution.reduce((sum, tier) => sum + tier.count, 0);
  }, [tierDistribution]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const COLORS = ['#e83b41', '#ffd159', '#4caf50', '#2196f3', '#9c27b0'];


  return {
    summaryStats,
    revenueByMovie,
    dailyRevenue,
    top5Movies,
    cinemaPerformance,
    foodComboSales,
    peakHours,
    tierDistribution,
    totalCustomers,
    formatPrice,
    formatNumber,
    COLORS,
  };
}
