export default function BannerStats({
  banners,
  setFilterActive,
  filterActive,
}) {
  return (
    <>
      {banners.length > 0 && (
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          marginBottom: '24px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <span style={{ color: '#e6e1e2', fontSize: '14px', fontWeight: 500 }}>Lọc theo trạng thái:</span>
          <button
            onClick={() => setFilterActive('ALL')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid',
              borderColor: filterActive === 'ALL' ? '#e83b41' : 'rgba(255,255,255,0.2)',
              background: filterActive === 'ALL' ? 'rgba(232, 59, 65, 0.2)' : 'transparent',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: filterActive === 'ALL' ? 600 : 400,
              transition: 'all 0.2s'
            }}
          >
            Tất cả ({banners.length})
          </button>
          <button
            onClick={() => setFilterActive('ACTIVE')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid',
              borderColor: filterActive === 'ACTIVE' ? '#4caf50' : 'rgba(255,255,255,0.2)',
              background: filterActive === 'ACTIVE' ? 'rgba(76, 175, 80, 0.2)' : 'transparent',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: filterActive === 'ACTIVE' ? 600 : 400,
              transition: 'all 0.2s'
            }}
          >
            Đang hiển thị ({banners.filter(b => b.isActive).length})
          </button>
          <button
            onClick={() => setFilterActive('INACTIVE')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid',
              borderColor: filterActive === 'INACTIVE' ? '#ff9800' : 'rgba(255,255,255,0.2)',
              background: filterActive === 'INACTIVE' ? 'rgba(255, 152, 0, 0.2)' : 'transparent',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: filterActive === 'INACTIVE' ? 600 : 400,
              transition: 'all 0.2s'
            }}
          >
            Đã ẩn ({banners.filter(b => !b.isActive).length})
          </button>
        </div>
      )}
    </>
  );
}
