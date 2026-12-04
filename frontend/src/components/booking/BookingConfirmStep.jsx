export default function BookingConfirmStep({
  step,
  setStep,
  movieData,
  cinemaData,
  selectedRoom,
  selectedShowtime,
  selectedSeats,
  prices,
  formatPrice,
  customerInfo,
  paymentMethod,
  setPaymentMethod,
  totalPrice,
  handleConfirm,
}) {
  return (
    <>
      {step === 3 && (
        <div className="book-ticket-step">
          <div className="book-ticket-confirm">
            <div className="book-ticket-confirm__header">
              <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 800, color: '#fff' }}>
                Xác nhận đặt vé
              </h2>
              <button
                className="btn btn--ghost"
                onClick={() => setStep(2)}
              >
                Quay lại
              </button>
            </div>

            <div className="book-ticket-confirm__content">
              <div className="book-ticket-confirm__info">
                <div className="book-ticket-confirm__section">
                  <h3>Thông tin phim</h3>
                  <div className="book-ticket-confirm__movie">
                    <img
                      src={movieData?.poster || ''}
                      alt="Movie poster"
                      style={{ width: '80px', height: '120px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '18px', marginBottom: '8px' }}>
                        {movieData?.title || ''}
                      </div>
                      <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                        {cinemaData?.name || ''}
                      </div>
                      <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                        {selectedRoom?.roomName} • {selectedRoom?.roomType}
                      </div>
                      <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                        {new Date(selectedShowtime.startTime).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="book-ticket-confirm__section">
                  <h3>Ghế đã chọn</h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {selectedSeats.map(seatId => {
                      const seat = selectedRoom.seats.find(s => s.seatId === seatId);
                      const priceEntry = prices.find(
                        p => p.roomType === selectedRoom.roomType && p.seatType === seat?.type
                      );
                      return (
                        <div key={seatId} className="book-ticket-seat-badge">
                          <span>{seatId}</span>
                          <span style={{ marginLeft: '8px', color: '#ffd159' }}>
                            {formatPrice(priceEntry?.price || 0)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="book-ticket-confirm__section checkout-section--compact">
                  <h3 className="checkout-section__title--small">Thông tin khách hàng</h3>
                  <div className="checkout-customer-info">
                    <div className="checkout-customer-info__item">
                      <span className="checkout-customer-info__label">Họ và tên:</span>
                      <span className="checkout-customer-info__value">{customerInfo.name}</span>
                    </div>
                    <div className="checkout-customer-info__item">
                      <span className="checkout-customer-info__label">Số điện thoại:</span>
                      <span className="checkout-customer-info__value">{customerInfo.phone}</span>
                    </div>
                    <div className="checkout-customer-info__item">
                      <span className="checkout-customer-info__label">Email:</span>
                      <span className="checkout-customer-info__value">{customerInfo.email}</span>
                    </div>
                  </div>
                </div>

                <div className="book-ticket-confirm__section">
                  <h3>Phương thức thanh toán</h3>
                  <div className="checkout-payment-methods">
                    <label className="checkout-payment-method">
                      <input
                        type="radio"
                        name="payment"
                        value="vnpay"
                        checked={paymentMethod === 'vnpay'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <div className="checkout-payment-method__content">
                        <span>VNPay</span>
                      </div>
                    </label>
                    <label className="checkout-payment-method">
                      <input
                        type="radio"
                        name="payment"
                        value="momo"
                        checked={paymentMethod === 'momo'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <div className="checkout-payment-method__content">
                        <span>MoMo</span>
                      </div>
                    </label>
                    <label className="checkout-payment-method">
                      <input
                        type="radio"
                        name="payment"
                        value="cash"
                        checked={paymentMethod === 'cash'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <div className="checkout-payment-method__content">
                        <span>Tiền mặt</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="book-ticket-confirm__sidebar">
                <div className="book-ticket-confirm__total">
                  <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginBottom: '8px' }}>
                    Tổng cộng
                  </div>
                  <div style={{ fontSize: '32px', fontWeight: 800, color: '#ffd159' }}>
                    {formatPrice(totalPrice)}
                  </div>
                  <button
                    className="btn btn--primary checkout-submit-btn"
                    onClick={handleConfirm}
                  >
                    Xác nhận thanh toán
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
