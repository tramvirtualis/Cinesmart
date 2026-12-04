export default function LoyaltyTab({
  userData,
  vouchers,
  publicVouchers,
  loadingVouchers,
  savingVoucherId,
  onSaveVoucher,
  onOpenBenefits,
}) {
  return (
    <div>
      {/* Loyalty Card Matching Image UI */}
      {(() => {
        const tierName = userData.tier === 'PLATINUM' ? 'BẠCH KIM' : userData.tier === 'GOLD' ? 'VÀNG' : userData.tier === 'SILVER' ? 'BẠC' : 'THÀNH VIÊN';
        const spent = userData.totalSpendLast12Months || 0;  // Use value stored in DB (backend recalculates on profile load)

        const thresholds = { 'MEMBER': 1500000, 'SILVER': 2500000, 'GOLD': 4500000, 'PLATINUM': 4500000 };
        const nextTiers = { 'MEMBER': 'Bạc', 'SILVER': 'Vàng', 'GOLD': 'Bạch Kim', 'PLATINUM': 'Bạch Kim' };
        const threshold = thresholds[userData.tier] || 0;
        const tierArray = ['MEMBER', 'SILVER', 'GOLD', 'PLATINUM'];
        const tierIndex = tierArray.indexOf(userData.tier);
        const currentBoundary = tierIndex > 0 ? thresholds[tierArray[tierIndex - 1]] : 0;

        let bgGradient = 'from-gray-700 to-gray-900 border-gray-500/30';
        let progress = 0;

        if (userData.tier === 'PLATINUM') {
          bgGradient = 'from-[#171a2a] to-[#0c1e36] border-blue-500/30';
          progress = 100;
        } else if (userData.tier === 'GOLD') {
          bgGradient = 'from-[#3a2c0c] to-[#261c02] border-yellow-500/30';
          progress = Math.max(0, Math.min(100, ((spent - currentBoundary) / (threshold - currentBoundary)) * 100));
        } else if (userData.tier === 'SILVER') {
          bgGradient = 'from-[#2c2d30] to-[#141517] border-gray-400/30';
          progress = Math.max(0, Math.min(100, ((spent - currentBoundary) / (threshold - currentBoundary)) * 100));
        } else {
          progress = Math.max(0, Math.min(100, (spent / threshold) * 100));
        }

        return (
          <div className={`bg-gradient-to-r ${bgGradient} text-white p-6 md:p-8 rounded-2xl relative shadow-2xl border overflow-hidden mb-10`}>
             <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay"></div>

             <div className="flex justify-between items-start mb-8 text-white relative z-10">
                <div>
                   <h1 className="text-4xl font-extrabold uppercase tracking-widest text-[#f8f9fa] drop-shadow-md mb-1">{tierName}</h1>
                   <p className="text-[#c9c4c5] mt-1 text-sm font-medium">{userData.name}</p>
                </div>
                <button 
                   onClick={onOpenBenefits}
                   className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-all px-4 py-2 rounded-full text-sm font-semibold border border-white/20 backdrop-blur-sm"
                >
                   Xem quyền lợi 
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                   </svg>
                </button>
             </div>

             <div className="relative z-10">
               <div className="flex justify-between items-end mb-1">
                  <div>
                    <div className="text-xs font-semibold text-[#c9c4c5] mb-1">Chi tiêu 12 tháng</div>
                    <div className="text-2xl font-bold">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(spent)}</div>
                  </div>
                  <div className="text-sm font-medium text-[#c9c4c5] flex flex-col items-end gap-1">
                    {userData.tier === 'PLATINUM' ? (
                      <span className="flex items-center gap-1">Hạng cao nhất <span className="text-lg">👑</span></span>
                    ) : (
                      <>
                        <span className="flex items-center gap-1">Hạng tiếp theo: {nextTiers[userData.tier]}</span>
                        {threshold > spent && <span className="text-xs opacity-75">Cần thêm {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(threshold - spent)}</span>}
                      </>
                    )}
                  </div>
               </div>

               <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden mt-3 shadow-inner">
                  <div className="h-full bg-white rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(255,255,255,0.8)]" style={{ width: `${progress}%` }}></div>
               </div>
             </div>
          </div>
        );
      })()}

      <div className="flex items-center gap-2 mb-6 text-white mt-10">
        <svg className="w-6 h-6 text-[#ffd159]" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
        </svg>
        <h3 className="font-bold text-xl drop-shadow-sm">Ưu đãi dành riêng cho Khách hàng {userData.tier === 'PLATINUM' ? 'Bạch Kim' : userData.tier === 'GOLD' ? 'Vàng' : userData.tier === 'SILVER' ? 'Bạc' : 'Thành viên'}</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loadingVouchers ? (
          <div className="col-span-full py-10 text-center text-[#c9c4c5]">Đang tải ưu đãi...</div>
        ) : (
          publicVouchers
            .filter(v => v.scope === userData.tier)
            .map(voucher => {
              const isSaved = vouchers.some(sv => sv.voucherId === voucher.voucherId || sv.id === voucher.voucherId);
              const isSaving = savingVoucherId === voucher.voucherId;

              return (
              <div key={voucher.voucherId || voucher.id} className="bg-[#1f191a] border border-[#4a3f41] rounded-xl overflow-hidden hover:border-blue-500/50 transition-all flex shadow-lg hover:shadow-blue-500/10">
                <div className={`w-1/3 flex flex-col justify-center items-center border-r border-[#4a3f41] relative ${voucher.image ? 'p-0 overflow-hidden' : 'bg-[#0c1825] p-4'}`}>
                   <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-[#1a1415] rounded-full border-r border-[#4a3f41] z-10"></div>
                   {voucher.image ? (
                       <img src={voucher.image} alt={voucher.name || voucher.title || 'Voucher'} className="w-full h-full object-cover" />
                   ) : (
                       <h4 className="font-extrabold text-center text-blue-400 text-sm tracking-wide leading-tight mt-1">CINESMART<br/>{userData.tier === 'PLATINUM' ? 'BẠCH KIM' : userData.tier === 'GOLD' ? 'VÀNG' : userData.tier === 'SILVER' ? 'BẠC' : ''}</h4>
                   )}
                </div>
                <div className="p-4 flex-1 flex justify-between items-center bg-gradient-to-r from-[#1f191a] to-[#2d2627] relative">
                   <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-[#1a1415] rounded-full border-l border-[#4a3f41]"></div>
                   <div className="pr-2 flex-1">
                      <h4 className="font-bold text-white mb-1.5 text-base leading-tight line-clamp-2">{voucher.title || voucher.name}</h4>
                      <p className="text-[#c9c4c5] text-xs mb-1">Số lượng: 1</p>
                      {voucher.endDate && (
                        <p className="text-[#6b6264] text-xs font-medium">HSD: {new Date(voucher.endDate).toLocaleDateString('vi-VN')}</p>
                      )}
                   </div>
                   <button 
                     className={`px-4 py-2 font-semibold rounded-lg text-sm transition-all ml-2 flex-shrink-0 ${isSaved ? 'bg-[#4a3f41] text-[#c9c4c5] cursor-not-allowed' : 'bg-[#e83b41] hover:bg-[#ff5258] text-white'}`}
                     onClick={() => !isSaved && !isSaving && onSaveVoucher(voucher.voucherId)}
                     disabled={isSaved || isSaving}
                   >
                     {isSaving ? 'Đang lưu...' : isSaved ? 'Đã lưu' : 'Lưu'}
                   </button>
                </div>
              </div>
            )})
        )}
        {!loadingVouchers && publicVouchers.filter(v => v.scope === userData.tier).length === 0 && (
          <div className="col-span-full py-8 text-center bg-[#2d2627]/50 rounded-xl border border-[#4a3f41] border-dashed">
            <span className="text-[#c9c4c5]">Hiện chưa có ưu đãi độc quyền nào khả dụng.</span>
          </div>
        )}
      </div>
    </div>
  );
}
