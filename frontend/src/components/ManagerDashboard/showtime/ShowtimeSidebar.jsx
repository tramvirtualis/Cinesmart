import { cinemaRoomService } from '../../../services/cinemaRoomService';

export default function ShowtimeSidebar({
  sidebarOpen,
  setSidebarOpen,
  movies,
  selectedMovie,
  setSelectedMovie,
  displayedRooms,
  showtimes,
  visibleRooms,
  setVisibleRooms,
}) {
  return (
    <>
      <div className={`showtime-timeline-sidebar ${sidebarOpen ? 'showtime-timeline-sidebar--open' : 'showtime-timeline-sidebar--closed'}`}>
        <div className="showtime-timeline-sidebar-header">
          <button 
            className="showtime-timeline-sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {sidebarOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </>
              ) : (
                <>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </>
              )}
            </svg>
          </button>
          {sidebarOpen && (
              <h3 className="showtime-timeline-sidebar-title">Phòng chiếu</h3>
          )}
        </div>

        {sidebarOpen && (
          <div className="showtime-timeline-sidebar-content">
            <div className="showtime-timeline-movies-grid">
              <label style={{ marginBottom: '8px', display: 'block', fontSize: '14px', fontWeight: '500' }}>
                Chọn phim để tạo lịch
              </label>
              <div className="showtime-timeline-movies-list">
                {movies.map(movie => {
                  const isSelected = selectedMovie?.movieId === movie.movieId;
                  return (
                    <div
                      key={movie.movieId}
                      className={`showtime-timeline-movie-card ${isSelected ? 'showtime-timeline-movie-card--selected' : ''}`}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('movieId', String(movie.movieId));
                        e.dataTransfer.setData('movieTitle', movie.title);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                onClick={() => {
                        setSelectedMovie(movie);
                      }}
                      title={`Click để chọn phim: ${movie.title}`}
                    >
                      {movie.poster ? (
                        <img 
                          src={movie.poster} 
                          alt={movie.title}
                          className="showtime-timeline-movie-poster"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="showtime-timeline-movie-poster-placeholder">
                          {movie.title.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="showtime-timeline-movie-info">
                        <div className="showtime-timeline-movie-title" title={movie.title}>
                          {movie.title}
                        </div>
                        {movie.duration && (
                          <div className="showtime-timeline-movie-duration">
                            {movie.duration} phút
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
        </div>

            <div className="showtime-timeline-rooms-list">
              {displayedRooms.map(room => {
                const roomShowtimes = showtimes.filter(st => {
                  // Count showtimes for this room, considering movie filter
                  if (st.roomId !== room.roomId) return false;
                  return true;
                });
                const isVisible = visibleRooms.has(room.roomId);
                return (
                  <div
                    key={room.roomId}
                    className={`showtime-timeline-room-item ${isVisible ? 'showtime-timeline-room-item--visible' : 'showtime-timeline-room-item--hidden'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      const newVisibleRooms = new Set(visibleRooms);
                      if (isVisible) {
                        newVisibleRooms.delete(room.roomId);
                      } else {
                        newVisibleRooms.add(room.roomId);
                      }
                      setVisibleRooms(newVisibleRooms);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                      <input
                        type="checkbox"
                        checked={isVisible}
                        onChange={() => {}} // Handled by parent onClick
                        onClick={(e) => e.stopPropagation()}
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent, #e11b22)' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div className="showtime-timeline-room-name">
                          {room.roomName}
                        </div>
                        <div className="showtime-timeline-room-type">
                          {cinemaRoomService.mapRoomTypeFromBackend(room.roomType)}
                        </div>
                        <div className="showtime-timeline-room-count">
                          {roomShowtimes.length} suất
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
