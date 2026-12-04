import { formatCurrency, formatDiscountBadge } from './checkoutUtils';
import PaymentMethodSelector from '../PaymentMethodSelector.jsx';

export default function CheckoutDetails({
  customerInfo,
  selectedVoucher,
  availableVouchers,
  setShowVoucherList,
  showVoucherList,
  setSelectedVoucher,
  loadingVouchers,
  getSubtotal,
  handleVoucherSelect,
  paymentMethod,
  setPaymentMethod,
  walletBalance,
  loadingWallet,
  getTotalAmount,
  formatPrice,
}) {
  return (
    <>
      <div className="lg:col-span-2 space-y-6">
        {/* Customer Information Card */}
        <div className="bg-gradient-to-br from-[#2d2627] to-[#1a1415] border border-[#4a3f41] rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#ffd159]">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            Thông tin khách hàng
          </h2>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#4a3f41]">
              <span className="text-sm font-medium text-[#c9c4c5]">Họ và tên:</span>
              <span className="text-white font-semibold">{customerInfo.name}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#4a3f41]">
              <span className="text-sm font-medium text-[#c9c4c5]">Số điện thoại:</span>
              <span className="text-white font-semibold">{customerInfo.phone}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-sm font-medium text-[#c9c4c5]">Email:</span>
              <span className="text-white font-semibold">{customerInfo.email}</span>
            </div>
          </div>
        </div>

        {/* Voucher Selection Card */}
        <div className="bg-gradient-to-br from-[#2d2627] to-[#1a1415] border border-[#4a3f41] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#ffd159]">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
              Voucher
            </h2>
            {!selectedVoucher && availableVouchers.length > 0 && (
              <button
                onClick={() => setShowVoucherList(!showVoucherList)}
                className="checkout-voucher-toggle-btn"
              >
                {showVoucherList ? 'Ẩn voucher' : 'Thêm voucher'}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  style={{ transform: showVoucherList ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 300ms ease' }}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            )}
          </div>

          {/* Selected Voucher Display */}
          {selectedVoucher && (
            <div className="checkout-voucher-selected">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="checkout-voucher-item__badge">{formatDiscountBadge(selectedVoucher)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="checkout-voucher-item__code">{selectedVoucher.code}</div>
                    <div className="checkout-voucher-item__name text-sm">{selectedVoucher.name}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedVoucher(null);
                    setShowVoucherList(false);
                  }}
                  className="checkout-voucher-remove-btn"
                  title="Bỏ chọn voucher"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Voucher List */}
          {loadingVouchers && (
            <div className="text-center py-4 text-[#c9c4c5] text-sm">
              Đang tải vouchers...
            </div>
          )}
          {!loadingVouchers && showVoucherList && availableVouchers.length > 0 && (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 mt-4">
              {availableVouchers.map((voucher) => {
                const isSelected = selectedVoucher?.voucherId === voucher.voucherId;
                const canUse = getSubtotal() >= (voucher.minOrder || voucher.minOrderAmount || 0);
                return (
                  <div
                    key={voucher.voucherId}
                    onClick={() => {
                      if (canUse) {
                        handleVoucherSelect(voucher);
                        setShowVoucherList(false);
                      }
                    }}
                    className={`checkout-voucher-item ${isSelected ? 'checkout-voucher-item--selected' : ''} ${!canUse ? 'checkout-voucher-item--disabled' : ''}`}
                    style={{ cursor: canUse ? 'pointer' : 'not-allowed' }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="checkout-voucher-item__radio">
                        <input
                          type="radio"
                          checked={isSelected}
                          onChange={() => { }}
                          disabled={!canUse}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="checkout-voucher-item__badge">{formatDiscountBadge(voucher)}</span>
                          <span className="checkout-voucher-item__code">{voucher.code}</span>
                        </div>
                        <div className="checkout-voucher-item__name">{voucher.name || voucher.title}</div>
                        {!canUse && (
                          <div className="checkout-voucher-item__warning text-xs text-[#ff5258] mt-1">
                            Đơn tối thiểu: {formatCurrency(voucher.minOrder || voucher.minOrderAmount || 0)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loadingVouchers && availableVouchers.length === 0 && (
            <div className="text-center py-4 text-[#c9c4c5] text-sm">
              Bạn chưa có voucher nào. <a href="/events" className="text-[#ffd159] hover:underline">Xem voucher</a>
            </div>
          )}
        </div>

        {/* Payment Method Card */}
        <PaymentMethodSelector
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          walletBalance={walletBalance}
          loadingWallet={loadingWallet}
          totalAmount={getTotalAmount()}
          formatPrice={formatPrice}
        />
      </div>
    </>
  );
}
