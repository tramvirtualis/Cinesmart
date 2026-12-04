export default function AdminHeader({
  activeSection,
}) {
  return (
    <>
      <header className="admin-header">
        <div className="admin-header__left">
          <h1 className="admin-header__title">
            {activeSection === 'movies' && 'Quản lý phim'}
            {activeSection === 'cinemas' && 'Quản lý cụm rạp'}
            {activeSection === 'bookings' && 'Quản lý đặt vé'}
            {activeSection === 'users' && 'Quản lý người dùng'}
            {activeSection === 'reviews' && 'Quản lý đánh giá'}
            {activeSection === 'vouchers' && 'Quản lý voucher'}
            {activeSection === 'foodbeverages' && 'Quản lý đồ ăn & nước uống'}
            {activeSection === 'banners' && 'Quản lý banner'}
            {activeSection === 'activities' && 'Quản lý hoạt động'}
            {activeSection === 'reports' && 'Báo cáo & Thống kê'}
          </h1>
        </div>
        <div className="admin-header__right">
          <div className="admin-header__user">
            <div className="admin-header__user-info">
              <div className="admin-header__user-name">Admin User</div>
              <div className="admin-header__user-role">Quản trị viên</div>
            </div>
            <div className="admin-header__user-avatar">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="20" fill="#4a3f41"/>
                <circle cx="20" cy="15" r="8" fill="#e6e1e2"/>
                <path d="M10 30c0-5.523 4.477-10 10-10s10 4.477 10 10" fill="#e6e1e2"/>
              </svg>
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('jwt');
              window.location.href = '/signin';
            }}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'rgba(232, 59, 65, 0.1)',
              border: '1px solid rgba(232, 59, 65, 0.3)',
              color: '#e83b41',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s',
              marginLeft: '16px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(232, 59, 65, 0.2)';
              e.target.style.borderColor = 'rgba(232, 59, 65, 0.5)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(232, 59, 65, 0.1)';
              e.target.style.borderColor = 'rgba(232, 59, 65, 0.3)';
            }}
            title="Đăng xuất"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Đăng xuất
          </button>
        </div>
      </header>
    </>
  );
}
