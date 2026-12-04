export default function ShowtimeModal({
  showShowtimeModal,
  selectedRoom,
  setShowShowtimeModal,
  setSelectedRoom,
  setShowtimeConflict,
  selectedCinema,
  loadingShowtimes,
  showtimesByDate,
  movies,
  truncateTitle,
}) {
  return (
    <>
      {showShowtimeModal && selectedRoom && (
        <div className="movie-modal-overlay" onClick={() => { setShowShowtimeModal(false); setSelectedRoom(null); setShowtimeConflict(null); }}>
          <div className="movie-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1200px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="movie-modal__header">
              <h2>Lịch chiếu - {selectedRoom.roomName} • {selectedCinema?.name}</h2>
              <button className="movie-modal__close" onClick={() => { setShowShowtimeModal(false); setSelectedRoom(null); setShowtimeConflict(null); }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="movie-modal__content" style={{ overflowY: 'auto', flex: 1 }}>
              {/* Timeline View Section */}
              <div style={{ marginTop: '24px' }}>
                <h3 style={{ 
                  color: '#fff', 
                  fontSize: '18px', 
                  fontWeight: 600, 
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  Lịch chiếu hiện tại
                </h3>

                {loadingShowtimes ? (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '60px 20px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderRadius: '12px',
                    border: '1px dashed rgba(255, 255, 255, 0.1)'
                  }}>
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#e83b41] mb-4"></div>
                    <p style={{ color: '#c9c4c5', fontSize: '16px', margin: 0 }}>Đang tải lịch chiếu...</p>
                  </div>
                ) : Object.keys(showtimesByDate).length === 0 ? (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '60px 20px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderRadius: '12px',
                    border: '1px dashed rgba(255, 255, 255, 0.1)'
                  }}>
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 20px', opacity: 0.3 }}>
                      <circle cx="12" cy="12" r="10"/>
                      <polyline points="12 6 12 12 16 14"/>
                    </svg>
                    <p style={{ color: '#c9c4c5', fontSize: '16px', margin: 0 }}>Chưa có lịch chiếu cho phòng này</p>
                    <p style={{ color: '#999', fontSize: '14px', marginTop: '8px' }}>Thêm lịch chiếu đầu tiên bằng form phía trên</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {Object.keys(showtimesByDate).sort().map(date => (
                      <div key={date} style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        borderRadius: '12px',
                        padding: '20px',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '12px',
                          marginBottom: '16px',
                          paddingBottom: '12px',
                          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                        }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#e83b41' }}>
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                            <line x1="16" y1="2" x2="16" y2="6"/>
                            <line x1="8" y1="2" x2="8" y2="6"/>
                            <line x1="3" y1="10" x2="21" y2="10"/>
                          </svg>
                          <span style={{ 
                            color: '#fff', 
                            fontSize: '16px', 
                            fontWeight: 600 
                          }}>
                            {new Date(date).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                          <span style={{ 
                            color: '#c9c4c5', 
                            fontSize: '14px',
                            marginLeft: 'auto'
                          }}>
                            {showtimesByDate[date].length} suất chiếu
                          </span>
                        </div>

                        {/* Timeline bars */}
                        <div style={{ position: 'relative', minHeight: '80px' }}>
                          {/* Timeline track */}
                          <div style={{
                            position: 'relative',
                            background: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '8px',
                            height: '60px',
                            border: '1px solid rgba(255, 255, 255, 0.1)'
                          }}>
                            {showtimesByDate[date].map(st => {
                              const movie = movies.find(m => m.movieId === st.movieId);
                              const startHour = parseInt(st.startTime.split(':')[0]);
                              const startMin = parseInt(st.startTime.split(':')[1]);
                              const endHour = parseInt(st.endTime.split(':')[0]);
                              const endMin = parseInt(st.endTime.split(':')[1]);
                              const startMinutes = startHour * 60 + startMin;
                              const endMinutes = endHour * 60 + endMin;
                              const left = ((startMinutes - 8 * 60) / (24 * 60 - 8 * 60)) * 100;
                              const width = ((endMinutes - startMinutes) / (24 * 60 - 8 * 60)) * 100;

                          return (
                                <div
                                  key={st.showtimeId}
                                  style={{
                                    position: 'absolute',
                                    left: `${Math.max(0, left)}%`,
                                    width: `${Math.min(100, width)}%`,
                                    minWidth: '120px',
                                    maxWidth: '200px',
                                    minHeight: '52px',
                                    height: 'auto',
                                    marginTop: '4px',
                                    marginLeft: '4px',
                                    background: 'linear-gradient(135deg, #e83b41 0%, #c62828 100%)',
                                    borderRadius: '6px',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    padding: '8px 12px',
                                    cursor: 'default',
                                    transition: 'all 0.2s',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                                    boxSizing: 'border-box'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.02)';
                                    e.currentTarget.style.zIndex = '10';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.style.zIndex = '1';
                                  }}
                                >
                                  <div style={{ 
                                    minWidth: 0,
                                    width: '100%'
                                  }}>
                                    <div style={{ 
                                      fontSize: '13px', 
                                      fontWeight: 600, 
                                      color: '#fff',
                                      marginBottom: '2px',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      lineHeight: '1.4'
                                    }}>
                                      {truncateTitle(movie?.title || `Phim #${st.movieId}`, 10)}
                                    </div>
                                    <div style={{ 
                                      fontSize: '11px', 
                                      color: 'rgba(255, 255, 255, 0.9)',
                                      display: 'flex',
                                      gap: '8px',
                                      alignItems: 'center'
                                    }}>
                                      <span>{st.startTime} - {st.endTime}</span>
                                      <span style={{ opacity: 0.8 }}>•</span>
                                      <span>{st.format}</span>
                                      <span style={{ opacity: 0.8 }}>•</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* List view below timeline */}
                        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {showtimesByDate[date].map(st => {
                            const movie = movies.find(m => m.movieId === st.movieId);
                            return (
                              <div 
                                key={st.showtimeId}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '16px',
                                  padding: '12px',
                                  background: 'rgba(255, 255, 255, 0.03)',
                                  borderRadius: '8px',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ 
                                    fontSize: '14px', 
                                    fontWeight: 600, 
                                    color: '#fff',
                                    marginBottom: '4px',
                                    wordWrap: 'break-word',
                                    whiteSpace: 'normal',
                                    lineHeight: '1.4'
                                  }}>
                                    {truncateTitle(movie?.title || `Phim #${st.movieId}`, 25)}
                                  </div>
                                  <div style={{ 
                                    fontSize: '12px', 
                                    color: '#c9c4c5',
                                    display: 'flex',
                                    gap: '12px',
                                    flexWrap: 'wrap'
                                  }}>
                                    <span>🕐 {st.startTime} - {st.endTime}</span>
                                    <span>🎬 {st.format}</span>
                                    <span>🗣️ {st.language}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
