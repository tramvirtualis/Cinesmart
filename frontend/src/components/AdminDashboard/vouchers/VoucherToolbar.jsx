export default function VoucherToolbar({
  searchTerm,
  setSearchTerm,
  filterType,
  setFilterType,
  enums,
  filterScope,
  setFilterScope,
  filterStatus,
  setFilterStatus,
  handleAdd,
  loading,
  enumsLoading,
}) {
  return (
    <>
      <div className="admin-card__header">
        <h2 className="admin-card__title">Quản lý voucher</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="movie-search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input className="movie-search__input" placeholder="Tìm mã hoặc tên voucher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="movie-filter" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">Tất cả loại giảm</option>
            {enums.discountTypes?.map(type => {
              const displayType = type === 'VALUE' ? 'AMOUNT' : type;
              const displayLabel = type === 'PERCENT' ? 'Phần trăm' : 'Số tiền';
              return (
                <option key={type} value={displayType}>{displayLabel}</option>
              );
            })}
          </select>
          <select className="movie-filter" value={filterScope} onChange={(e) => setFilterScope(e.target.value)}>
            <option value="">Tất cả loại</option>
            <option value="PUBLIC">Công khai</option>
            <option value="PRIVATE">Riêng tư</option>
            <option value="SILVER">Hạng Bạc</option>
            <option value="GOLD">Hạng Vàng</option>
            <option value="PLATINUM">Hạng Bạch Kim</option>
          </select>
          <select className="movie-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option value="true">Hoạt động</option>
            <option value="upcoming">Sắp diễn ra</option>
            <option value="expired">Đã kết thúc</option>
          </select>
          <button className="btn btn--primary" onClick={handleAdd} disabled={loading || enumsLoading}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Tạo voucher
          </button>
        </div>
      </div>
    </>
  );
}
