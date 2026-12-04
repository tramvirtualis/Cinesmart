export default function VoucherTable({
  loading,
  filtered,
  currentVouchers,
  handleEdit,
  handleDelete,
  getStatusInfo,
  discountBadge,
  totalPages,
  currentPage,
  setCurrentPage,
}) {
  return (
    <>
      <div className="admin-card__content">
        {loading ? (
          <div className="movie-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ animation: 'spin 1s linear infinite' }}>
              <circle cx="12" cy="12" r="10" strokeDasharray="31.416" strokeDashoffset="31.416">
                <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416;0 31.416" repeatCount="indefinite"/>
                <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416;-31.416" repeatCount="indefinite"/>
              </circle>
            </svg>
            <p>Đang tải...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="movie-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 8h20M2 12h20M2 16h20"/></svg>
            <p>Không có voucher nào</p>
          </div>
        ) : (
          <div className="movie-grid">
            {currentVouchers.map(v => (
              <div key={v.voucherId} className="movie-card">
                <div
                  className="movie-card__poster"
                  style={{ width: '100%', height: '160px', overflow: 'hidden', position: 'relative', padding: 0 }}
                >
                  <img
                    src={v.image || 'https://via.placeholder.com/1000x430?text=Voucher'}
                    alt={v.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <div className="movie-card__overlay">
                    <button className="movie-card__action" onClick={() => handleEdit(v)} title="Chỉnh sửa" disabled={loading}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button className="movie-card__action movie-card__action--delete" onClick={() => handleDelete(v.voucherId)} title="Xóa" disabled={loading}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                  <div className="movie-card__status" style={{ backgroundColor: getStatusInfo(v.status).color }}>
                    {getStatusInfo(v.status).text}
                  </div>
                  <div className="movie-card__badge" style={{ position: 'absolute', top: 8, left: 8, background: '#e83b41', color: '#fff', padding: '4px 8px', borderRadius: 6, fontWeight: 800 }}>
                    {discountBadge(v)}
                  </div>
                </div>
                <div className="movie-card__content">
                  <h3 className="movie-card__title">{v.name}</h3>
                  {v.scope === 'PRIVATE' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 8 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#7b61ff' }}>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                      <span style={{ fontSize: '12px', color: '#7b61ff', fontWeight: 500 }}>Riêng tư</span>
                    </div>
                  )}
                  {v.scope === 'SILVER' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 8 }}>
                      <span style={{ fontSize: '12px', color: '#c0c0c0', fontWeight: 800, background: '#1a1a1a', padding: '2px 6px', borderRadius: '4px' }}>Hạng Bạc</span>
                    </div>
                  )}
                  {v.scope === 'GOLD' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 8 }}>
                      <span style={{ fontSize: '12px', color: '#ffd700', fontWeight: 800, background: '#3a2c0c', padding: '2px 6px', borderRadius: '4px' }}>Hạng Vàng</span>
                    </div>
                  )}
                  {v.scope === 'PLATINUM' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 8 }}>
                      <span style={{ fontSize: '12px', color: '#00d2ff', fontWeight: 800, background: '#0b2b40', padding: '2px 6px', borderRadius: '4px' }}>Hạng Bạch Kim</span>
                    </div>
                  )}
                  <div className="movie-card__meta">
                    <span className="movie-card__genre">Mã: {v.code}</span>
                    <span className="movie-card__rating">{v.startDate ? new Date(v.startDate).toLocaleDateString('vi-VN') : ''} — {v.endDate ? new Date(v.endDate).toLocaleDateString('vi-VN') : ''}</span>
                  </div>
                  <div className="movie-card__director">{v.description}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filtered.length > 0 && totalPages > 1 && (() => {
          const getPageNumbers = () => {
            const pages = [];
            const maxVisible = 7;

            if (totalPages <= maxVisible) {
              for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
              }
            } else {
              pages.push(1);

              if (currentPage <= 4) {
                for (let i = 2; i <= 5; i++) {
                  pages.push(i);
                }
                pages.push('ellipsis-end');
                pages.push(totalPages);
              } else if (currentPage >= totalPages - 3) {
                pages.push('ellipsis-start');
                for (let i = totalPages - 4; i <= totalPages; i++) {
                  pages.push(i);
                }
              } else {
                pages.push('ellipsis-start');
                pages.push(currentPage - 1);
                pages.push(currentPage);
                pages.push(currentPage + 1);
                pages.push('ellipsis-end');
                pages.push(totalPages);
              }
            }

            return pages;
          };

          const pageNumbers = getPageNumbers();

          return (
            <div className="movie-reviews-pagination mt-8 justify-center" style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
              <button
                className="movie-reviews-pagination__btn"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </button>
              {pageNumbers.map((page, index) => {
                if (page === 'ellipsis-start' || page === 'ellipsis-end') {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      style={{
                        padding: '8px 4px',
                        color: 'rgba(255, 255, 255, 0.5)',
                        fontSize: '14px',
                        userSelect: 'none'
                      }}
                    >
                      ...
                    </span>
                  );
                }
                return (
                  <button
                    key={page}
                    className={`movie-reviews-pagination__btn movie-reviews-pagination__btn--number ${currentPage === page ? 'movie-reviews-pagination__btn--active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                className="movie-reviews-pagination__btn"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
            </div>
          );
        })()}
      </div>
    </>
  );
}
