import { useState, useEffect } from 'react';
import { cancelOrderAdmin } from '../../services/customer';
import BookingFilters from './bookings/BookingFilters.jsx';
import BookingTable from './bookings/BookingTable.jsx';
import BookingPagination from './bookings/BookingPagination.jsx';
import BookingDetailModal from './bookings/BookingDetailModal.jsx';
import useBookingOrders from './bookings/useBookingOrders';

// Booking Management Component
function BookingManagement({ cinemas: cinemasList, movies: moviesList, onOrdersChange }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCinema, setFilterCinema] = useState('');
  const [filterMovie, setFilterMovie] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selected, setSelected] = useState(null);
  const [sortField, setSortField] = useState('showtime');
  const [sortDirection, setSortDirection] = useState('desc');
  const [orderTypeFilter, setOrderTypeFilter] = useState('ALL'); // ALL, TICKET, FOOD_ONLY
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const itemsPerPage = 10;

  // Load orders from backend
  useBookingOrders({ setLoading, setError, cinemasList, setOrders, onOrdersChange, refreshTrigger });

  const withinRange = (dt) => {
    if (!dt) return true; // Nếu không có date, không filter
    const t = new Date(dt).getTime();
    if (isNaN(t)) return true; // Nếu date không hợp lệ, không filter
    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      if (t < from.getTime()) return false;
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      if (t > to.getTime()) return false;
    }
    return true;
  };

  const isExpired = (o) => {
    if (o.orderType === 'FOOD_ONLY') {
      // Food orders don't expire based on showtime, they're always valid
      return false;
    }
    return new Date(o.showtime).getTime() < Date.now();
  };
  const derivedStatus = (o) => {
    if (o.status === 'CANCELLED') return 'CANCELLED';
    if (o.orderType === 'FOOD_ONLY') {
      return 'ACTIVE'; // Food orders are always active
    }
    return (isExpired(o) ? 'EXPIRED' : 'ACTIVE'); // Còn hạn / Hết hạn
  };

  const filtered = orders.filter(o => {
    // Filter by order type
    if (orderTypeFilter === 'TICKET') {
      if (o.orderType !== 'TICKET') return false;
    } else if (orderTypeFilter === 'FOOD_ONLY') {
      // Đơn đồ ăn: Phải là FOOD_ONLY và không có bất kỳ thông tin vé nào
      // LƯU Ý: cinemaComplexId và cinemaName có thể có ở đơn đồ ăn, không phải là thông tin vé
      if (o.orderType !== 'FOOD_ONLY') return false;
      if (o.movieId ||
        o.movieTitle ||
        (o.seats && o.seats.length > 0) ||
        o.showtimeId ||
        o.roomId ||
        o.roomName) {
        return false;
      }
    }
    // Nếu orderTypeFilter === 'ALL', không filter theo orderType

    // Text search - chỉ áp dụng nếu có searchTerm
    if (searchTerm && searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      const matches =
        o.user.name.toLowerCase().includes(term) ||
        o.user.phone.toLowerCase().includes(term) ||
        (o.movieTitle && o.movieTitle.toLowerCase().includes(term)) ||
        (o.cinemaName && o.cinemaName.toLowerCase().includes(term)) ||
        (o.orderType === 'FOOD_ONLY' && 'đồ ăn'.includes(term));
      if (!matches) return false;
    }

    // Cinema filter - áp dụng cho cả đơn vé (TICKET) và đơn đồ ăn (FOOD_ONLY) nếu có cinemaComplexId
    if (filterCinema && filterCinema !== '') {
      // Filter theo cụm rạp cho cả đơn vé và đơn đồ ăn
      if (!o.cinemaComplexId || String(o.cinemaComplexId) !== String(filterCinema)) {
        return false;
      }
    }

    // Movie filter - chỉ áp dụng khi có filterMovie
    if (filterMovie && filterMovie !== '') {
      if (!o.movieId || String(o.movieId) !== String(filterMovie)) {
        return false;
      }
    }

    // Status filter - chỉ áp dụng khi có filterStatus
    if (filterStatus && filterStatus !== '') {
      if (derivedStatus(o) !== filterStatus) {
        return false;
      }
    }

    // Date range filter - chỉ áp dụng khi có dateFrom hoặc dateTo
    if (dateFrom || dateTo) {
      const dateToCheck = o.orderType === 'FOOD_ONLY' ? (o.orderDate || o.showtime) : o.showtime;
      if (!withinRange(dateToCheck)) {
        return false;
      }
    }

    return true;
  });

  // Debug: Log filtered results
  useEffect(() => {
    console.log('=== Filter Debug ===');
    console.log('Total orders:', orders.length);
    console.log('Filtered orders:', filtered.length);
    console.log('OrderTypeFilter:', orderTypeFilter);
    console.log('SearchTerm:', searchTerm);
    console.log('FilterCinema:', filterCinema);
    console.log('FilterMovie:', filterMovie);
    console.log('FilterStatus:', filterStatus);
    console.log('DateFrom:', dateFrom);
    console.log('DateTo:', dateTo);
    if (filtered.length !== orders.length) {
      console.log('Some orders were filtered out. Filtered orders:', filtered.map(o => ({ id: o.bookingId, type: o.orderType })));
    }
  }, [orders, filtered, orderTypeFilter, searchTerm, filterCinema, filterMovie, filterStatus, dateFrom, dateTo]);

  const statusColor = (s) => ({ ACTIVE: '#4caf50', EXPIRED: '#9e9e9e', CANCELLED: '#e83b41' }[s] || '#9e9e9e');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sorted = [...filtered].sort((a, b) => {
    let aVal, bVal;
    switch (sortField) {
      case 'bookingId':
        aVal = a.bookingId;
        bVal = b.bookingId;
        break;
      case 'customer':
        aVal = a.user.name.toLowerCase();
        bVal = b.user.name.toLowerCase();
        break;
      case 'movie':
        aVal = a.movieTitle.toLowerCase();
        bVal = b.movieTitle.toLowerCase();
        break;
      case 'showtime':
        aVal = new Date(a.showtime).getTime();
        bVal = new Date(b.showtime).getTime();
        break;
      case 'amount':
        aVal = a.totalAmount;
        bVal = b.totalAmount;
        break;
      case 'status':
        aVal = derivedStatus(a);
        bVal = derivedStatus(b);
        break;
      default:
        aVal = new Date(a.showtime).getTime();
        bVal = new Date(b.showtime).getTime();
    }

    if (typeof aVal === 'string') {
      return sortDirection === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    } else {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }
  });

  // Pagination calculation
  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentOrders = sorted.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCinema, filterMovie, filterStatus, dateFrom, dateTo, orderTypeFilter]);

  // Count orders by type - Phải dùng filtered để nhất quán với danh sách hiển thị
  // Tạo một hàm helper để check xem order có pass các filter không (trừ orderTypeFilter)
  const passesOtherFilters = (o) => {
    // Text search - chỉ áp dụng khi có searchTerm
    if (searchTerm && searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      const matches =
        o.user.name.toLowerCase().includes(term) ||
        o.user.phone.toLowerCase().includes(term) ||
        (o.movieTitle && o.movieTitle.toLowerCase().includes(term)) ||
        (o.cinemaName && o.cinemaName.toLowerCase().includes(term)) ||
        (o.orderType === 'FOOD_ONLY' && 'đồ ăn'.includes(term));
      if (!matches) return false;
    }

    // Cinema filter - QUAN TRỌNG: áp dụng cho cả đơn vé (TICKET) và đơn đồ ăn (FOOD_ONLY) nếu có cinemaComplexId
    if (filterCinema && filterCinema !== '') {
      // Filter theo cụm rạp cho cả đơn vé và đơn đồ ăn
      if (!o.cinemaComplexId || String(o.cinemaComplexId) !== String(filterCinema)) {
        return false;
      }
    }

    // Movie filter - chỉ áp dụng khi có filterMovie
    if (filterMovie && filterMovie !== '') {
      if (!o.movieId || String(o.movieId) !== String(filterMovie)) {
        return false;
      }
    }

    // Status filter - chỉ áp dụng khi có filterStatus
    if (filterStatus && filterStatus !== '') {
      if (derivedStatus(o) !== filterStatus) {
        return false;
      }
    }

    // Date range filter - chỉ áp dụng khi có dateFrom hoặc dateTo
    if (dateFrom || dateTo) {
      const dateToCheck = o.orderType === 'FOOD_ONLY' ? (o.orderDate || o.showtime) : o.showtime;
      if (!withinRange(dateToCheck)) {
        return false;
      }
    }

    return true;
  };

  // Đếm đơn vé: orderType === 'TICKET' HOẶC có thông tin vé (dù orderType là gì)
  // LƯU Ý: cinemaComplexId và cinemaName KHÔNG phải là thông tin vé (đơn đồ ăn cũng có)
  const ticketOrdersCount = orders.filter(o => {
    if (!passesOtherFilters(o)) return false;
    if (o.orderType === 'TICKET') return true;
    // Nếu có thông tin vé (KHÔNG bao gồm cinemaComplexId/cinemaName), tính là đơn vé
    if (o.movieId || o.movieTitle || (o.seats && o.seats.length > 0) || o.showtimeId || o.roomId || o.roomName) {
      return true;
    }
    return false;
  }).length;

  // Đếm đơn đồ ăn: orderType === 'FOOD_ONLY' VÀ không có thông tin vé
  // LƯU Ý: cinemaComplexId và cinemaName có thể có ở đơn đồ ăn, không phải là thông tin vé
  const foodOrdersCount = orders.filter(o => {
    if (!passesOtherFilters(o)) return false;
    if (o.orderType !== 'FOOD_ONLY') return false;
    // Không được có bất kỳ thông tin vé nào (KHÔNG bao gồm cinemaComplexId/cinemaName)
    if (o.movieId || o.movieTitle || (o.seats && o.seats.length > 0) || o.showtimeId || o.roomId || o.roomName) {
      return false;
    }
    return true;
  }).length;

  // Đếm tất cả: tất cả orders pass các filter (trừ orderTypeFilter)
  const allOrdersCount = orders.filter(o => passesOtherFilters(o)).length;

  const handleCancelOrder = async () => {
    if (!selected) return;

    // Check if already cancelled
    if (selected.status === 'CANCELLED') {
      alert('Đơn hàng này đã được hủy.');
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${selected.bookingId} không? Hành động này sẽ hoàn tiền vào ví người dùng.`)) {
      return;
    }

    try {
      const reason = window.prompt("Nhập lý do hủy đơn (tùy chọn):", "Admin hủy đơn hàng");
      if (reason === null) return;

      setLoading(true);
      await cancelOrderAdmin(selected.bookingId, reason);
      alert('Hủy đơn hàng thành công!');
      setSelected(null);
      setRefreshTrigger(prev => prev + 1);
    } catch (err) {
      alert(err.message || 'Hủy đơn hàng thất bại');
      setLoading(false);
    }
  };

  return (
    <div className="admin-card">
      <BookingFilters
        setOrderTypeFilter={setOrderTypeFilter}
        orderTypeFilter={orderTypeFilter}
        allOrdersCount={allOrdersCount}
        ticketOrdersCount={ticketOrdersCount}
        foodOrdersCount={foodOrdersCount}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterCinema={filterCinema}
        setFilterCinema={setFilterCinema}
        cinemasList={cinemasList}
        filterMovie={filterMovie}
        setFilterMovie={setFilterMovie}
        moviesList={moviesList}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        dateFrom={dateFrom}
        setDateFrom={setDateFrom}
        dateTo={dateTo}
        setDateTo={setDateTo}
      />

      <div className="admin-card__content">
        <BookingTable
          sortField={sortField}
          sortDirection={sortDirection}
          loading={loading}
          error={error}
          sorted={sorted}
          orderTypeFilter={orderTypeFilter}
          handleSort={handleSort}
          currentOrders={currentOrders}
          statusColor={statusColor}
          derivedStatus={derivedStatus}
          setSelected={setSelected}
        />

        {/* Pagination */}
        <BookingPagination
          sorted={sorted}
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      <BookingDetailModal
        selected={selected}
        setSelected={setSelected}
        statusColor={statusColor}
        derivedStatus={derivedStatus}
        handleCancelOrder={handleCancelOrder}
      />
    </div>
  );
}

export default BookingManagement;
