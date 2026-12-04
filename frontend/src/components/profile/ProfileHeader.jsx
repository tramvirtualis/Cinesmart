export default function ProfileHeader({ userData, uploadingAvatar, onAvatarUpload }) {
  return (
    <div className="profile-header">
      <div className="profile-header__avatar">
        {userData.avatar ? (
          <img 
            src={userData.avatar} 
            alt="Avatar" 
            className="profile-avatar-image"
          />
        ) : (
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="60" r="60" fill="#4a3f41"/>
            <circle cx="60" cy="45" r="25" fill="#e6e1e2"/>
            <path d="M30 90c0-16.569 13.431-30 30-30s30 13.431 30 30" fill="#e6e1e2"/>
          </svg>
        )}
        <div style={{ position: 'relative' }}>
          <input
            type="file"
            accept="image/*"
            onChange={onAvatarUpload}
            disabled={uploadingAvatar}
            style={{
              position: 'absolute',
              width: '40px',
              height: '40px',
              opacity: 0,
              cursor: uploadingAvatar ? 'not-allowed' : 'pointer',
              zIndex: 2
            }}
            id="avatar-upload"
          />
          <label
            htmlFor="avatar-upload"
            className="profile-header__edit-avatar"
            title={uploadingAvatar ? 'Đang tải...' : 'Đổi ảnh đại diện'}
            style={{
              cursor: uploadingAvatar ? 'not-allowed' : 'pointer',
              opacity: uploadingAvatar ? 0.6 : 1
            }}
          >
            {uploadingAvatar ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" strokeDasharray="31.416" strokeDashoffset="31.416">
                  <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416;0 31.416" repeatCount="indefinite"/>
                  <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416;-31.416" repeatCount="indefinite"/>
                </circle>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            )}
          </label>
        </div>
      </div>
      <div className="profile-header__info">
        <h1 className="profile-header__name">{userData.name}</h1>
        <div className="profile-header__meta">
          <span>{userData.email}</span>
          <span>{userData.phone}</span>
        </div>
      </div>
    </div>
  );
}
