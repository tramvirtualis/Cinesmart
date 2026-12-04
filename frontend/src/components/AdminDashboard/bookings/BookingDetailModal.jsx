import { QRCodeSVG } from 'qrcode.react';

export default function BookingDetailModal({
  selected,
  setSelected,
  statusColor,
  derivedStatus,
  handleCancelOrder,
}) {
  return (
    <>
      {selected && (
        <div className="movie-modal-overlay" onClick={() => setSelected(null)}>
          <div className="movie-modal" onClick={(e) => e.stopPropagation()}>
            <div className="movie-modal__header">
              <h2>Chi tiết đơn #{selected.bookingId}</h2>
              <button className="movie-modal__close" onClick={() => setSelected(null)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>
            <div className="movie-modal__content">
              <div className="admin-dashboard-grid">
                <div className="admin-card">
                  <div className="admin-card__header"><h3 className="admin-card__title">Thông tin</h3></div>
                  <div className="admin-card__content">
                    <div className="movie-table-title" style={{ color: '#fff', fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>{selected.user.name}</div>
                    <div className="movie-table-rating" style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '14px', marginBottom: '12px' }}>{selected.user.email} • {selected.user.phone}</div>
                    {selected.orderType === 'FOOD_ONLY' ? (
                      <>
                        <div style={{ marginTop: 8, marginBottom: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '20px' }}>🍿</span>
                            <strong style={{ color: '#ffd159', fontSize: '15px', fontWeight: 600 }}>Đơn hàng đồ ăn</strong>
                          </div>
                          {selected.cinemaName && (
                            <div style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '14px', marginTop: '4px' }}>
                              <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Cụm rạp:</span> {selected.cinemaName}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ marginTop: 8, color: 'rgba(255, 255, 255, 0.9)', fontSize: '14px', marginBottom: '4px' }}>{selected.movieTitle} • {selected.cinemaName} • {selected.roomName}</div>
                        <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '14px' }}>Suất: {new Date(selected.showtime).toLocaleString('vi-VN')}</div>
                      </>
                    )}
                    <div style={{ marginTop: 12, color: 'rgba(255, 255, 255, 0.7)', fontSize: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      Ngày đặt: {new Date(selected.showtime).toLocaleString('vi-VN')}
                    </div>
                  </div>
                </div>
                <div className="admin-card">
                  <div className="admin-card__header">
                    <h3 className="admin-card__title">
                      {selected.orderType === 'FOOD_ONLY' ? 'Đồ ăn & Thanh toán' : 'Ghế & Thanh toán'}
                    </h3>
                  </div>
                  <div className="admin-card__content">
                    {selected.orderType === 'FOOD_ONLY' ? (
                      <>
                        {selected.combos && selected.combos.length > 0 ? (
                          <div style={{ marginBottom: 12 }}>
                            {selected.combos.map((combo, idx) => (
                              <div key={idx} style={{ marginBottom: 8, padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                <div style={{ fontWeight: 600, color: '#fff', fontSize: '15px', marginBottom: '4px' }}>{combo.comboName}</div>
                                <div style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.7)' }}>
                                  Số lượng: {combo.quantity} × {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(combo.price / combo.quantity)} = <strong style={{ color: '#ffd159' }}>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(combo.price)}</strong>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Không có thông tin đồ ăn</div>
                        )}
                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                          <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '14px', marginBottom: '4px' }}>Tổng tiền:</div>
                          <div style={{ color: '#fff', fontSize: '18px', fontWeight: 700 }}>
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selected.totalAmount)}
                          </div>
                          <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px', marginTop: '4px' }}>Phương thức: {selected.paymentMethod}</div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                          {selected.seats.map(s => (
                            <span
                              key={s}
                              className="badge-rating"
                              style={{ background: 'linear-gradient(180deg,#7b61ff,#4a1a5c)', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                        <div>Giá vé: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selected.pricePerSeat)} / ghế</div>
                        {selected.combos && selected.combos.length > 0 && (
                          <div style={{ marginTop: 8, marginBottom: 8 }}>
                            <div style={{ fontWeight: 600, marginBottom: 4 }}>🍿 Đồ ăn kèm:</div>
                            {selected.combos.map((combo, idx) => (
                              <div key={idx} style={{ fontSize: '14px', color: '#666', marginLeft: 12 }}>
                                {combo.comboName} × {combo.quantity}
                              </div>
                            ))}
                          </div>
                        )}
                        <div>Tổng: <strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selected.totalAmount)}</strong> • {selected.paymentMethod}</div>
                      </>
                    )}
                    <div style={{ marginTop: 8 }}>
                      <span className="movie-status-badge" style={{ backgroundColor: statusColor(derivedStatus(selected)) }}>
                        {derivedStatus(selected) === 'ACTIVE' ? 'Còn hạn' : 'Hết hạn'}
                      </span>
                    </div>
                  </div>
                </div>
                {/* QR Code Card */}
                <div className="admin-card" style={{ gridColumn: '1 / -1' }}>
                  <div className="admin-card__header">
                    <h3 className="admin-card__title">Mã QR Code</h3>
                  </div>
                  <div className="admin-card__content" style={{ textAlign: 'center', padding: '24px' }}>
                    {selected.orderType === 'FOOD_ONLY' ? (
                      <>
                        <div style={{ fontSize: '14px', color: '#666', marginBottom: '16px', fontWeight: 500 }}>
                          Mã QR Code - Vui lòng quét tại rạp
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                          <QRCodeSVG
                            value={JSON.stringify({
                              orderId: String(selected.bookingId || '').replace('ORD-', ''),
                              type: 'FOOD_ORDER',
                              orderDate: (() => {
                                if (!selected.orderDate) return '';
                                const date = new Date(selected.orderDate);
                                const day = String(date.getDate()).padStart(2, '0');
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const year = date.getFullYear();
                                return `${day}/${month}/${year}`;
                              })(),
                              totalAmount: String(selected.totalAmount || '0'),
                              foodItems: (selected.combos || []).map(combo => ({
                                foodComboId: String(combo.foodComboId || combo.id || ''),
                                name: String(combo.comboName || ''),
                                quantity: combo.quantity || 0,
                                price: String(combo.price || '0')
                              }))
                            })}
                            size={200}
                            level="M"
                            includeMargin={true}
                          />
                        </div>
                        <div style={{ fontSize: '12px', color: '#999', fontWeight: 500 }}>
                          Order ID: {selected.bookingId}
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: '14px', color: '#666', marginBottom: '16px', fontWeight: 500 }}>
                          Mã QR Code - Vui lòng quét tại rạp
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                          <QRCodeSVG
                            value={JSON.stringify((() => {
                              // Create bookingId: orderId-showtimeId-yyyy-MM-dd'T'HH:mm:ss
                              const orderIdNum = String(selected.bookingId || '').replace('ORD-', '');
                              const showtimeId = selected.showtimeId || '';
                              const showtimeStart = selected.showtime;

                              let bookingId = '';
                              if (showtimeStart && showtimeId) {
                                const date = new Date(showtimeStart);
                                const year = date.getFullYear();
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const day = String(date.getDate()).padStart(2, '0');
                                const hours = String(date.getHours()).padStart(2, '0');
                                const minutes = String(date.getMinutes()).padStart(2, '0');
                                const seconds = String(date.getSeconds()).padStart(2, '0');
                                const formattedDate = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
                                bookingId = `${orderIdNum}-${showtimeId}-${formattedDate}`;
                              } else {
                                bookingId = `${orderIdNum}-${Date.now()}`;
                              }

                              // Format date: dd/MM/yyyy
                              const formatDateForQR = (dateString) => {
                                if (!dateString) return '';
                                const date = new Date(dateString);
                                const day = String(date.getDate()).padStart(2, '0');
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const year = date.getFullYear();
                                return `${day}/${month}/${year}`;
                              };

                              // Format time: HH:mm
                              const formatTimeForQR = (dateString) => {
                                if (!dateString) return '';
                                const date = new Date(dateString);
                                const hours = String(date.getHours()).padStart(2, '0');
                                const minutes = String(date.getMinutes()).padStart(2, '0');
                                return `${hours}:${minutes}`;
                              };

                              // Map room type (remove TYPE_ prefix if present)
                              const mapRoomType = (roomType) => {
                                if (!roomType) return '2D';
                                return String(roomType).replace('TYPE_', '');
                              };

                              // Sort seats
                              const sortedSeats = [...(selected.seats || [])].sort();

                              // Create QR data object with exact order
                              const qrData = {};
                              qrData.bookingId = String(bookingId || '');
                              qrData.orderId = String(orderIdNum || '');
                              qrData.movie = String(selected.movieTitle || '');
                              qrData.cinema = String(selected.cinemaName || '');
                              qrData.date = formatDateForQR(showtimeStart);
                              qrData.time = formatTimeForQR(showtimeStart);
                              qrData.seats = sortedSeats;
                              qrData.format = mapRoomType(selected.roomType);

                              return qrData;
                            })())}
                            size={200}
                            level="H"
                            includeMargin={true}
                          />
                        </div>
                        <div style={{ fontSize: '12px', color: '#999', fontWeight: 500 }}>
                          {(() => {
                            const orderIdNum = String(selected.bookingId || '').replace('ORD-', '');
                            const showtimeId = selected.showtimeId || '';
                            const showtimeStart = selected.showtime;

                            if (showtimeStart && showtimeId) {
                              const date = new Date(showtimeStart);
                              const year = date.getFullYear();
                              const month = String(date.getMonth() + 1).padStart(2, '0');
                              const day = String(date.getDate()).padStart(2, '0');
                              const hours = String(date.getHours()).padStart(2, '0');
                              const minutes = String(date.getMinutes()).padStart(2, '0');
                              const seconds = String(date.getSeconds()).padStart(2, '0');
                              const formattedDate = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
                              return `Booking ID: ${orderIdNum}-${showtimeId}-${formattedDate}`;
                            }
                            return `Order ID: ${orderIdNum}`;
                          })()}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="movie-modal__footer">
              {selected.status !== 'CANCELLED' && (
                <button
                  className="btn"
                  style={{
                    backgroundColor: '#e83b41',
                    color: '#fff',
                    marginRight: 'auto'
                  }}
                  onClick={handleCancelOrder}
                >
                  Hủy đơn hàng
                </button>
              )}
              <button className="btn btn--ghost" onClick={() => setSelected(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
