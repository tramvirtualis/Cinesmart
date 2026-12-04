export default function CheckoutSummary({
  bookingData,
  cartData,
  formatPrice,
  getSubtotal,
  selectedVoucher,
  getDiscountAmount,
  getTotalAmount,
  getCashbackInfo,
  handleSubmit,
  isSubmitting,
}) {
  return (
    <>
      <div className="lg:col-span-1">
        <div className="bg-gradient-to-br from-[#2d2627] to-[#1a1415] border border-[#4a3f41] rounded-xl p-6 sticky top-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#ffd159]">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            Đơn hàng
          </h2>

          {/* Cinema Info */}
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#4a3f41]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#ffd159] flex-shrink-0">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="text-sm text-white font-medium">
              {bookingData?.cinemaName || (cartData?.cinema ? `Cinestar ${cartData.cinema.name} (${cartData.cinema.province})` : 'Chưa chọn rạp')}
            </span>
          </div>

          {/* Order Items */}
          <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
            {/* Movie Tickets */}
            {bookingData && (
              <div>
                <div className="text-sm font-semibold text-white mb-3">Vé phim</div>
                <div className="bg-[#1a1415] rounded-lg p-4 border border-[#4a3f41]">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-semibold mb-1 truncate">{bookingData.movieTitle || 'Vé xem phim'}</div>
                      <div className="text-xs text-[#c9c4c5] mb-1">
                        {bookingData.room?.roomName} • {bookingData.room?.roomType}
                        {bookingData.showtime && (
                          <> • {new Date(bookingData.showtime.startTime).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</>
                        )}
                      </div>
                      <div className="text-xs text-[#c9c4c5]">
                        Ghế: {bookingData.seats?.join(', ')}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {(() => {
                        const startTime = bookingData.showtime?.startTime;
                        const isWeekendTicket = startTime
                          ? [0, 6].includes(new Date(startTime).getDay())
                          : false;
                        const ticketBaseTotal = bookingData.baseTotalPrice
                          ?? (isWeekendTicket && bookingData.totalPrice
                            ? Math.round(bookingData.totalPrice / 1.3)
                            : 0);
                        const ticketTotal = bookingData.totalPrice || 0;
                        const showWeekendPricing = isWeekendTicket
                          && ticketBaseTotal > 0
                          && ticketTotal > ticketBaseTotal;

                        if (showWeekendPricing) {
                          return (
                            <>
                              <div className="text-xs text-[#c9c4c5] line-through">
                                {formatPrice(ticketBaseTotal)}
                              </div>
                              <div className="text-[#ffd159] font-bold">
                                {formatPrice(ticketTotal)}
                              </div>
                              <div className="text-[10px] text-[#4caf50] font-semibold">
                                +30% Weekend
                              </div>
                            </>
                          );
                        }

                        return (
                          <div className="text-[#ffd159] font-bold">
                            {formatPrice(ticketTotal)}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Food & Drinks */}
            {cartData && cartData.items && cartData.items.length > 0 && (
              <div>
                {bookingData && <div className="text-sm font-semibold text-white mb-3 mt-4">Đồ ăn nước uống</div>}
                <div className="space-y-3">
                  {cartData.items.map((item) => (
                    <div key={item.id} className="bg-[#1a1415] rounded-lg p-3 border border-[#4a3f41] flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-medium text-sm truncate">{item.name}</div>
                        <div className="text-xs text-[#c9c4c5]">
                          {formatPrice(item.price)} x {item.quantity}
                        </div>
                      </div>
                      <div className="text-[#ffd159] font-bold text-sm whitespace-nowrap">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="pt-4 border-t border-[#4a3f41] mb-6 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#c9c4c5]">Tạm tính:</span>
              <span className="text-white font-semibold">{formatPrice(getSubtotal())}</span>
            </div>
            {selectedVoucher && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#c9c4c5]">Giảm giá ({selectedVoucher.code}):</span>
                <span className="text-[#4caf50] font-semibold">-{formatPrice(getDiscountAmount())}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2 border-t border-[#4a3f41]">
              <span className="text-lg font-semibold text-white">Tổng cộng:</span>
              <span className="text-2xl font-extrabold text-[#ffd159]">{formatPrice(getTotalAmount())}</span>
            </div>

            {/* Cashback Info */}
            {(() => {
              const cashback = getCashbackInfo();
              if (cashback) {
                return (
                  <div className="mt-2 p-3 bg-[#4caf50]/10 border border-[#4caf50]/20 rounded-lg flex items-center gap-2">
                     <div className="w-8 h-8 rounded-full bg-[#4caf50]/20 flex items-center justify-center flex-shrink-0">
                       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4caf50" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                         <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                         <polyline points="22 4 12 14.01 9 11.01"></polyline>
                       </svg>
                     </div>
                     <span className="text-xs font-semibold text-[#4caf50]">
                       Bạn sẽ được hoàn <span className="text-sm font-bold underline">{formatPrice(cashback.amount)}</span> vào ví sau khi thanh toán thành công
                     </span>
                  </div>
                );
              }
              return null;
            })()}
          </div>

          {/* Submit Button */}
          <button
            className="w-full bg-gradient-to-r from-[#e83b41] to-[#ff5258] hover:from-[#ff5258] hover:to-[#ff6b6b] text-white font-bold py-4 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
          </button>
        </div>
      </div>
    </>
  );
}
