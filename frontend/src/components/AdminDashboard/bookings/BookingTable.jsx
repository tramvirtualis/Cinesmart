import SortIcon from './SortIcon';
export default function BookingTable({
  loading,
  error,
  sorted,
  orderTypeFilter,
  handleSort,
  currentOrders,
  statusColor,
  derivedStatus,
  setSelected,
  sortField,
  sortDirection,
}) {
  return (
    <>
      {loading ? (
        <div className="movie-empty">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#e83b41] mb-4"></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      ) : error ? (
        <div className="movie-empty">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
          <p>{error}</p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="movie-empty">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
          <p>
            {orderTypeFilter === 'TICKET' ? 'Không có đơn đặt vé' :
              orderTypeFilter === 'FOOD_ONLY' ? 'Không có đơn đồ ăn' :
                'Không có đơn hàng nào'}
          </p>
        </div>
      ) : (
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('bookingId')}>
                  Mã <SortIcon field="bookingId" sortField={sortField} sortDirection={sortDirection} />
                </th>
                <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('customer')}>
                  Khách hàng <SortIcon field="customer" sortField={sortField} sortDirection={sortDirection} />
                </th>
                <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('movie')}>
                  {orderTypeFilter === 'FOOD_ONLY' ? 'Sản phẩm' : 'Phim / Rạp / Phòng'} <SortIcon field="movie" sortField={sortField} sortDirection={sortDirection} />
                </th>
                {orderTypeFilter !== 'FOOD_ONLY' && (
                  <>
                    <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('showtime')}>
                      Suất <SortIcon field="showtime" sortField={sortField} sortDirection={sortDirection} />
                    </th>
                    <th>Ghế</th>
                  </>
                )}
                <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('amount')}>
                  Thanh toán <SortIcon field="amount" sortField={sortField} sortDirection={sortDirection} />
                </th>
                <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('status')}>
                  Trạng thái <SortIcon field="status" sortField={sortField} sortDirection={sortDirection} />
                </th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {currentOrders.map(o => (
                <tr key={o.bookingId}>
                  <td>#{o.bookingId}</td>
                  <td>
                    <div className="movie-table-title">{o.user.name}</div>
                    <div className="movie-table-rating">{o.user.phone}</div>
                  </td>
                  <td>
                    {o.orderType === 'FOOD_ONLY' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                          fontSize: '20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                          color: '#fff'
                        }}>🍿</span>
                        <div>
                          <div className="movie-table-title" style={{ color: '#fbbf24', fontWeight: 600 }}>Đơn hàng đồ ăn</div>
                          <div className="movie-table-rating">
                            {o.cinemaName ? `${o.cinemaName} • ` : ''}
                            {o.combos && o.combos.length > 0
                              ? `${o.combos.length} combo${o.combos.length > 1 ? 's' : ''} • ${o.combos.reduce((sum, c) => sum + (c.quantity || 0), 0)} sản phẩm`
                              : 'Không có thông tin'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="movie-table-title">{o.movieTitle}</div>
                        <div className="movie-table-rating">{o.cinemaName} • {o.roomName}</div>
                      </>
                    )}
                  </td>
                  {orderTypeFilter !== 'FOOD_ONLY' && (
                    <>
                      <td>
                        <>
                          <div className="movie-table-title">{new Date(o.showtime).toLocaleDateString('vi-VN')}</div>
                          <div className="movie-table-rating">{new Date(o.showtime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</div>
                        </>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {o.seats.map(s => (
                            <span
                              key={s}
                              className="badge-rating"
                              style={{
                                background: 'linear-gradient(180deg,#7b61ff,#4a1a5c)',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                              }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                    </>
                  )}
                  <td>
                    <div className="movie-table-title">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(o.totalAmount)}</div>
                    <div className="movie-table-rating">{o.paymentMethod}</div>
                  </td>
                  <td>
                    <span className="movie-status-badge" style={{ backgroundColor: statusColor(derivedStatus(o)) }}>
                      {derivedStatus(o) === 'ACTIVE' ? 'Còn hạn' : derivedStatus(o) === 'CANCELLED' ? 'Đã hủy' : 'Hết hạn'}
                    </span>
                  </td>
                  <td>
                    <div className="movie-table-actions">
                      <button className="movie-action-btn" title="Chi tiết" onClick={() => setSelected(o)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="8" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
