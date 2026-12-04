export default function OverviewTab({ userData, onEdit }) {
  return (
    <div>
      {/* Personal Information */}
      <div className="profile-section">
        <h2 className="profile-section__title">Thông tin cá nhân</h2>
        <div className="profile-info-grid">
          <div className="profile-info-item">
            <span className="profile-info-item__label">Họ và tên</span>
            <span className="profile-info-item__value">{userData.name}</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-item__label">Email</span>
            <span className="profile-info-item__value">{userData.email}</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-item__label">Số điện thoại</span>
            <span className="profile-info-item__value">{userData.phone}</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-item__label">Ngày sinh</span>
            <span className="profile-info-item__value">
              {userData.dob ? new Date(userData.dob).toLocaleDateString('vi-VN') : '-'}
            </span>
          </div>
          <div className="profile-info-item col-span-full">
            <span className="profile-info-item__label">Địa chỉ</span>
            <span className="profile-info-item__value">
              {[userData.address?.description, userData.address?.province]
                .filter(Boolean)
                .join(', ') || '-'}
            </span>
          </div>
        </div>
        <button className="btn btn--primary mt-5" onClick={onEdit}>
          Chỉnh sửa thông tin
        </button>
      </div>

    </div>
  );
}
