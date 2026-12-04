export default function BannerList({
  loading,
  banners,
  handleAddNew,
  filteredBanners,
  updatingOrder,
  handleDragStart,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleDragEnd,
  draggedBannerId,
  dragOverBannerId,
  handleEdit,
  setDeleteConfirm,
  togglingBannerId,
  handleToggleActive,
}) {
  return (
    <>
      {loading ? (
        <div className="banner-management__loading">
          <div className="spinner"></div>
          <p>Đang tải danh sách banner...</p>
        </div>
      ) : (
        <>
          {/* Banners Grid */}
          {banners.length === 0 ? (
            <div className="banner-management__empty">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
              </svg>
              <h3>Chưa có banner nào</h3>
              <p>Thêm banner mới để hiển thị trên trang chủ</p>
              <button className="btn btn--primary" onClick={handleAddNew}>
                Thêm Banner Đầu Tiên
              </button>
            </div>
          ) : filteredBanners.length === 0 ? (
            <div className="banner-management__empty">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
              </svg>
              <h3>Không có banner nào</h3>
              <p>Không tìm thấy banner với bộ lọc đã chọn</p>
            </div>
          ) : (
            <div className="banner-grid">
              {filteredBanners.map((banner) => (
                <div 
                  key={banner.id} 
                  className="banner-card" 
                  draggable={!updatingOrder}
                  onDragStart={(e) => handleDragStart(e, banner.id)}
                  onDragOver={(e) => handleDragOver(e, banner.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, banner.id)}
                  onDragEnd={handleDragEnd}
                  style={{
                    opacity: banner.isActive ? (draggedBannerId === banner.id ? 0.5 : 1) : 0.6,
                    position: 'relative',
                    cursor: updatingOrder ? 'wait' : 'move',
                    border: dragOverBannerId === banner.id ? '2px solid #ffd159' : '1px solid transparent',
                    transition: 'border 0.2s ease, opacity 0.2s ease',
                    transform: dragOverBannerId === banner.id ? 'scale(1.02)' : 'scale(1)'
                  }}
                >
                  {!banner.isActive && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'rgba(0, 0, 0, 0.7)',
                      color: '#ff9800',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      zIndex: 10,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12"/>
                      </svg>
                      Đã ẩn
                    </div>
                  )}
                  <div className="banner-card__image-wrapper">
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      background: 'rgba(0, 0, 0, 0.7)',
                      color: '#ffd159',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 600,
                      zIndex: 11,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      pointerEvents: 'none'
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 12h18M12 3v18"/>
                      </svg>
                      Kéo để sắp xếp
                    </div>
                    <img 
                      src={banner.image || '/placeholder-banner.jpg'} 
                      alt={`Banner ${banner.id}`}
                      className="banner-card__image"
                      onError={(e) => { e.target.src = '/placeholder-banner.jpg'; }}
                      draggable={false}
                    />
                    <div className="banner-card__overlay">
                      <button
                        className="banner-card__btn banner-card__btn--edit"
                        onClick={() => handleEdit(banner)}
                        title="Chỉnh sửa"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button
                        className="banner-card__btn banner-card__btn--delete"
                        onClick={() => setDeleteConfirm(banner.id)}
                        title="Xóa"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                          <line x1="10" y1="11" x2="10" y2="17"/>
                          <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="banner-card__info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span className="banner-card__name">{banner.name || `Banner #${banner.id}`}</span>
                      <span style={{ fontSize: '12px', color: '#999', fontWeight: 500 }}>
                        Thứ tự: {banner.displayOrder !== undefined ? banner.displayOrder : 0}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{
                        fontSize: '12px',
                        color: banner.isActive ? '#4caf50' : '#999',
                        fontWeight: 500,
                        minWidth: '60px',
                        textAlign: 'right'
                      }}>
                        {togglingBannerId === banner.id ? 'Đang xử lý...' : (banner.isActive ? 'Hiển thị' : 'Ẩn')}
                      </span>
                      <label style={{
                        display: 'inline-block',
                        position: 'relative',
                        width: '48px',
                        height: '26px',
                        cursor: togglingBannerId === banner.id ? 'wait' : 'pointer',
                        userSelect: 'none'
                      }}>
                        <input
                          type="checkbox"
                          checked={banner.isActive || false}
                          onChange={() => handleToggleActive(banner.id)}
                          disabled={togglingBannerId === banner.id}
                          style={{
                            opacity: 0,
                            width: 0,
                            height: 0
                          }}
                        />
                        <span style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: banner.isActive ? '#4caf50' : '#666',
                          borderRadius: '13px',
                          transition: 'background 0.3s',
                          pointerEvents: 'none'
                        }}>
                          <span style={{
                            position: 'absolute',
                            content: '""',
                            height: '20px',
                            width: '20px',
                            left: banner.isActive ? 'calc(100% - 22px)' : '3px',
                            bottom: '3px',
                            background: '#fff',
                            borderRadius: '50%',
                            transition: 'left 0.3s',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }} />
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
