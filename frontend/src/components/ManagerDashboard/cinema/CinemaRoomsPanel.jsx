export default function CinemaRoomsPanel({
  cinemas,
  handleAddRoom,
  openShowtimes,
  setSelectedRoom,
  setSelectedCinema,
  handleEditRoom,
  handleDeleteRoom,
}) {
  return (
    <>
      <div className="cinema-management__content">
        {!cinemas || cinemas.length === 0 ? (
          <div className="cinema-empty-state" style={{ 
            textAlign: 'center', 
            padding: '60px 20px',
            color: '#c9c4c5'
          }}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', opacity: 0.5 }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>Chưa có cụm rạp nào được gán cho bạn</p>
            <p style={{ fontSize: '14px', opacity: 0.7 }}>Vui lòng liên hệ admin để được gán cụm rạp</p>
          </div>
        ) : (
          <div className="cinema-list">
            {cinemas.map(cinema => (
              <div key={cinema.complexId} className="cinema-card" style={{
                background: 'var(--panel-dark, #1e1718)',
                border: '1px solid rgba(232, 59, 65, 0.2)',
                borderRadius: '20px',
                padding: '32px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.3s ease'
              }}>
                <div className="cinema-card__header" style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid rgba(232, 59, 65, 0.2)' }}>
                  <div className="cinema-card__info" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                      <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '16px',
                        background: 'rgba(232, 59, 65, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid rgba(232, 59, 65, 0.3)'
                      }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#e83b41' }}>
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 className="cinema-card__name" style={{ 
                          margin: 0, 
                          fontSize: '26px', 
                          fontWeight: 700, 
                          color: '#fff',
                          marginBottom: '8px'
                        }}>
                          {cinema.name || 'Chưa có tên'}
                        </h3>
                        <div className="cinema-card__details" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#c9c4c5', fontSize: '14px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                              <circle cx="12" cy="10" r="3"/>
                            </svg>
                            <span>{cinema.address || 'Chưa có địa chỉ'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '16px' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        background: 'rgba(232, 59, 65, 0.2)',
                        border: '1px solid rgba(232, 59, 65, 0.3)',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#e83b41'
                      }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        <span>{cinema.rooms?.length || 0} phòng chiếu</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="cinema-card__rooms" style={{ marginTop: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h4 style={{ margin: 0, color: '#fff', fontSize: '20px', fontWeight: 600 }}>
                      Phòng chiếu
                    </h4>
                    <button 
                      className="btn btn--primary btn--small" 
                      onClick={() => handleAddRoom(cinema)}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                      </svg>
                      Thêm phòng
                    </button>
                  </div>
                  {cinema.rooms && cinema.rooms.length === 0 ? (
                    <div className="cinema-empty" style={{
                      textAlign: 'center',
                      padding: '48px 20px',
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontSize: '14px',
                      background: 'rgba(10, 6, 20, 0.4)',
                      borderRadius: '12px',
                      border: '1px dashed rgba(232, 59, 65, 0.2)'
                    }}>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '12px', opacity: 0.4, margin: '0 auto 12px' }}>
                        <rect x="3" y="4" width="18" height="18" rx="2"/>
                        <line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      <p style={{ margin: 0 }}>Chưa có phòng chiếu. Nhấn "Thêm phòng" để tạo mới.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                      {cinema.rooms.map(room => (
                        <div key={room.roomId} className="room-card" style={{
                          background: 'var(--panel-dark, #1e1718)',
                          border: '1px solid rgba(232, 59, 65, 0.2)',
                          borderRadius: '16px',
                          padding: '20px',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px'
                        }}>
                          <div className="room-card__header" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div className="room-card__info" style={{ width: '100%' }}>
                              <h4 className="room-card__name" style={{ 
                                fontSize: '18px', 
                                fontWeight: 700, 
                                margin: '0 0 12px', 
                                color: '#fff' 
                              }}>
                                {room.roomName}
                              </h4>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '0' }}>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '4px 12px',
                                  background: 'rgba(232, 59, 65, 0.2)',
                                  border: '1px solid rgba(232, 59, 65, 0.3)',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  color: '#e83b41'
                                }}>
                                  {room.roomType}
                                </span>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '4px 12px',
                                  background: 'rgba(232, 59, 65, 0.2)',
                                  border: '1px solid rgba(232, 59, 65, 0.3)',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  color: '#e83b41'
                                }}>
                                  {room.rows} × {room.cols}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="room-card__actions" style={{ 
                            display: 'flex', 
                            gap: '8px', 
                            flexWrap: 'wrap',
                            width: '100%',
                            marginTop: '4px'
                          }}>
                            <button
                              className="btn btn--ghost btn--small"
                              onClick={() => openShowtimes(cinema, room)}
                              style={{ flex: '1 1 auto', minWidth: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                                <line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="16" y1="2" x2="16" y2="6"/>
                              </svg>
                              Lịch chiếu
                            </button>
                            <button
                              className="cinema-action-btn"
                              onClick={() => { setSelectedRoom(room); setSelectedCinema(cinema); }}
                              title="Xem layout ghế"
                              style={{ flexShrink: 0 }}
                            >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2"/>
                                <path d="M9 9h6v6H9z"/>
                              </svg>
                            </button>
                            <button 
                              className="cinema-action-btn" 
                              onClick={() => handleEditRoom(cinema, room)} 
                              title="Chỉnh sửa"
                              style={{ flexShrink: 0 }}
                            >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                              </svg>
                            </button>
                            <button 
                              className="cinema-action-btn cinema-action-btn--delete" 
                              onClick={() => handleDeleteRoom(cinema, room.roomId)} 
                              title="Xóa"
                              style={{ flexShrink: 0 }}
                            >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
