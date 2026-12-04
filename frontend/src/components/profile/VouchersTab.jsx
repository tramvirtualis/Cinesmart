export default function VouchersTab({ vouchers, loadingVouchers }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 className="profile-section__title">Voucher của tôi ({vouchers.length})</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loadingVouchers ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#e83b41] mb-4"></div>
              <p className="text-[#c9c4c5]">Đang tải voucher...</p>
            </div>
          </div>
        ) : vouchers.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <svg className="w-16 h-16 mx-auto mb-4 text-[#4a3f41]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
            <p className="text-[#c9c4c5] text-lg">Bạn chưa có voucher nào</p>
            <a href="/events" className="text-[#e83b41] hover:text-[#ff5258] mt-2 inline-block">
              Khám phá voucher ngay →
            </a>
          </div>
        ) : (
          vouchers.map((voucher) => {
            const discountBadge = voucher.discountType === 'PERCENT'
              ? `-${voucher.discountPercent}%`
              : voucher.discount > 0
              ? `-${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(voucher.discount)}`
              : 'FREE';
            const statusText = voucher.status === 'upcoming' ? 'Sắp diễn ra' : voucher.status === 'available' ? 'Có thể dùng' : 'Đã hết hạn';
            const statusColor = voucher.status === 'upcoming' ? 'bg-[#ff9800]' : voucher.status === 'available' ? 'bg-[#4caf50]' : 'bg-[#9e9e9e]';

            return (
              <div 
                key={voucher.voucherId || voucher.id} 
                className="group relative bg-gradient-to-br from-[#2d2627] to-[#1a1415] border border-[#4a3f41] rounded-2xl overflow-hidden hover:border-[#e83b41] transition-all duration-300 hover:shadow-xl hover:shadow-[#e83b41]/20 hover:-translate-y-1"
              >
                {/* Image Section */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={voucher.image || 'https://via.placeholder.com/1000x430?text=Voucher'}
                    alt={voucher.title || voucher.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                  <div className="absolute top-3 left-3 bg-gradient-to-r from-[#e83b41] to-[#ff5258] text-white text-xs font-extrabold px-3 py-1.5 rounded-lg shadow-lg backdrop-blur-sm border border-white/20">
                    {discountBadge}
                  </div>

                  {voucher.scope !== 'PUBLIC' && voucher.scope !== 'PRIVATE' && (
                    <div className="absolute top-12 left-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-xs font-bold px-3 py-1 rounded-lg shadow border border-yellow-300/30">
                      Hạng {voucher.scope === 'SILVER' ? 'Bạc' : voucher.scope === 'GOLD' ? 'Vàng' : voucher.scope === 'PLATINUM' ? 'Bạch Kim' : voucher.scope}
                    </div>
                  )}

                  <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-lg text-xs font-bold uppercase shadow-lg backdrop-blur-sm border ${statusColor} text-white border-white/20`}>
                    {statusText}
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-5 flex flex-col min-h-[200px]">
                  <h3 className="text-lg font-bold text-white mb-3 line-clamp-2 leading-tight">
                    {voucher.title || voucher.name}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="inline-flex items-center px-3 py-1.5 bg-[#4a3f41]/60 border border-[#4a3f41] rounded-lg text-xs font-semibold text-[#ffd159]">
                      Mã: {voucher.code}
                    </span>
                    {voucher.expiryDate && (
                      <span className="inline-flex items-center px-3 py-1.5 bg-[#4a3f41]/60 border border-[#4a3f41] rounded-lg text-xs font-semibold text-[#ffd159]">
                        HSD: {new Date(voucher.expiryDate).toLocaleDateString('vi-VN')}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#c9c4c5] line-clamp-2 mb-4 flex-1">
                    {voucher.description || 'Không có mô tả'}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
