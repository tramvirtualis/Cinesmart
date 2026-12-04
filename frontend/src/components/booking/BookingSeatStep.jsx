export default function BookingSeatStep({
  step,
  loadingShowtime,
  showtimeError,
  navigate,
  selectedShowtime,
  loadingRoom,
  roomError,
  selectedRoom,
  movieData,
  cinemaData,
  dateFromUrl,
  showtimeFromUrl,
  renderSeatLayout,
  selectedSeats,
  pricesData,
  formatPrice,
  totalPrice,
  isUserBlocked,
  setShowBlockedModal,
  selectedMovie,
  movieIdFromUrl,
  selectedCinema,
  cinemaIdFromUrl,
  cinemaNameFromUrl,
  baseTotalPrice,
  isNavigatingToCheckoutRef,
}) {
  return (
    <>
      {step === 2 && (
        <>
          {loadingShowtime ? (
            <div className="book-ticket-step">
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.7)' }}>
                <p>Đang tải thông tin suất chiếu...</p>
              </div>
            </div>
          ) : showtimeError ? (
            <div className="book-ticket-step">
              <div style={{ textAlign: 'center', padding: '40px', color: '#f87171' }}>
                <p style={{ marginBottom: '16px' }}>{showtimeError}</p>
                <button
                  onClick={() => navigate('/')}
                  style={{
                    padding: '12px 24px',
                    background: '#e83b41',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  Về trang chủ
                </button>
              </div>
            </div>
          ) : !selectedShowtime ? (
            <div className="book-ticket-step">
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.7)' }}>
                <p>Không tìm thấy thông tin suất chiếu</p>
                <button
                  onClick={() => navigate('/')}
                  style={{
                    padding: '12px 24px',
                    background: '#e83b41',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: 600,
                    marginTop: '16px'
                  }}
                >
                  Về trang chủ
                </button>
              </div>
            </div>
          ) : loadingRoom ? (
            <div className="book-ticket-step">
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.7)' }}>
                <p>Đang tải thông tin phòng chiếu...</p>
              </div>
            </div>
          ) : roomError ? (
            <div className="book-ticket-step">
              <div style={{ textAlign: 'center', padding: '40px', color: '#f87171' }}>
                <p style={{ marginBottom: '16px' }}>{roomError}</p>
                <button
                  onClick={() => navigate('/')}
                  style={{
                    padding: '12px 24px',
                    background: '#e83b41',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  Về trang chủ
                </button>
              </div>
            </div>
          ) : selectedRoom && selectedShowtime ? (
            <div className="book-ticket-step">
              <div className="book-ticket-seat-selection">
                <div className="book-ticket-seat-selection__header">
                  <div>
                    <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                      {movieData?.title || 'Đặt vé phim'}
                    </h2>
                    <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                      {cinemaData?.name || ''} • {selectedRoom?.roomName || ''} • {selectedRoom?.roomType || ''}
                    </div>
                    <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginTop: '4px' }}>
                      {selectedShowtime?.startTime ? new Date(selectedShowtime.startTime).toLocaleString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      }) : (dateFromUrl && showtimeFromUrl ? `${showtimeFromUrl} ${dateFromUrl}` : '')}
                    </div>
                  </div>
                </div>

                <div className="book-ticket-seat-selection__layout">
                  {renderSeatLayout()}
                </div>

                {selectedSeats.length > 0 && (
                  <div className="book-ticket-seat-selection__summary">
                    <div className="book-ticket-seat-selection__selected">
                      <span>Ghế đã chọn:</span>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {selectedSeats.map(seatId => {
                          const seat = selectedRoom.seats.find(s => s.seatId === seatId);

                          // Lấy giá từ pricesData dựa trên roomType + seatType
                          let seatPrice = 0;
                          let baseSeatPrice = 0;
                          let isWeekend = false;

                          if (pricesData.length > 0 && selectedRoom) {
                            // Check if showtime is weekend
                            const showtimeDate = new Date(selectedShowtime.startTime);
                            const dayOfWeek = showtimeDate.getDay();
                            isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

                            // Find price from pricesData
                            const priceRecord = pricesData.find(p =>
                              p.roomType === selectedRoom.roomType && p.seatType === seat?.type
                            );

                            if (priceRecord) {
                              baseSeatPrice = priceRecord.price;
                              seatPrice = isWeekend ? baseSeatPrice * 1.3 : baseSeatPrice;
                            }
                          }

                          return (
                            <div key={seatId} className="book-ticket-seat-badge">
                              <span>{seatId}</span>
                              <span style={{ marginLeft: '8px', color: '#ffd159' }}>
                                {isWeekend && baseSeatPrice > 0 && (
                                  <span style={{ textDecoration: 'line-through', fontSize: '12px', color: '#c9c4c5', marginRight: '4px' }}>
                                    {formatPrice(baseSeatPrice)}
                                  </span>
                                )}
                                {formatPrice(seatPrice)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="book-ticket-seat-selection__total">
                      <span>Tổng cộng:</span>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                        {selectedShowtime && selectedSeats.length > 0 && (() => {
                          // Check if showtime is weekend
                          const showtimeDate = new Date(selectedShowtime.startTime);
                          const dayOfWeek = showtimeDate.getDay();
                          const isWeekendShowtime = dayOfWeek === 0 || dayOfWeek === 6;

                          if (isWeekendShowtime && pricesData.length > 0) {
                            // Tính tổng giá gốc
                            const totalBasePrice = selectedSeats.reduce((total, seatId) => {
                              const seat = selectedRoom.seats.find(s => s.seatId === seatId);
                              const priceRecord = pricesData.find(p =>
                                p.roomType === selectedRoom.roomType && p.seatType === seat?.type
                              );
                              return total + (priceRecord?.price || 0);
                            }, 0);

                            return (
                              <>
                                <span style={{ fontSize: '14px', color: '#c9c4c5', textDecoration: 'line-through' }}>
                                  {formatPrice(totalBasePrice)}
                                </span>
                              </>
                            );
                          }
                        })()}
                        <span style={{ fontSize: '24px', fontWeight: 800, color: '#ffd159' }}>
                          {formatPrice(totalPrice)}
                        </span>
                        {selectedShowtime && selectedSeats.length > 0 && (() => {
                          // Check if showtime is weekend
                          const showtimeDate = new Date(selectedShowtime.startTime);
                          const dayOfWeek = showtimeDate.getDay();
                          const isWeekendShowtime = dayOfWeek === 0 || dayOfWeek === 6;

                          return isWeekendShowtime && (
                            <span style={{ fontSize: '12px', color: '#4caf50', fontWeight: 600 }}>
                              +30% Weekend
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="book-ticket-seat-selection__continue">
                      <button
                        className="btn btn--primary"
                        onClick={() => {
                          if (isUserBlocked) {
                            setShowBlockedModal(true);
                            return;
                          }
                          // Save booking info to localStorage
                          // Đảm bảo seats là array và có ít nhất 1 ghế
                          if (!selectedSeats || selectedSeats.length === 0) {
                            alert('Vui lòng chọn ít nhất một ghế');
                            return;
                          }

                          const bookingInfo = {
                            movieId: selectedMovie || movieIdFromUrl,
                            cinemaId: selectedCinema || cinemaIdFromUrl,
                            cinemaName: cinemaData?.name || cinemaNameFromUrl,
                            showtime: selectedShowtime,
                            showtimeId: selectedShowtime?.showtimeId || null, // Thêm showtimeId để Checkout có thể dùng
                            room: selectedRoom,
                            seats: Array.isArray(selectedSeats) ? selectedSeats : [], // Đảm bảo seats là array
                            totalPrice: totalPrice,
                            baseTotalPrice: baseTotalPrice,
                            movieTitle: movieData?.title || ''
                          };

                          localStorage.setItem('pendingBooking', JSON.stringify(bookingInfo));
                          // Đánh dấu đang navigate đến checkout để không gửi DESELECT
                          isNavigatingToCheckoutRef.current = true;
                          // Navigate to food and drinks page with ticket
                          navigate('/food-drinks-with-ticket');
                        }}
                        style={{
                          padding: '14px 32px',
                          minWidth: '200px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center'
                        }}
                      >
                        TIẾP TỤC
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="book-ticket-step">
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.7)' }}>
                <p>Không có thông tin phòng chiếu</p>
                <button
                  onClick={() => navigate('/')}
                  style={{
                    padding: '12px 24px',
                    background: '#e83b41',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: 600,
                    marginTop: '16px'
                  }}
                >
                  Về trang chủ
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
