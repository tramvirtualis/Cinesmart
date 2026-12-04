export default function ShowtimeDetailPanel({
  selectedShowtime,
  setSelectedShowtime,
  handleDeleteShowtime,
}) {
  return (
    <>
      {selectedShowtime && (
        <div className="showtime-timeline-modal" onClick={() => setSelectedShowtime(null)}>
          <div className="showtime-timeline-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="showtime-timeline-modal-header">
              <h3>{selectedShowtime.movieTitle}</h3>
              <button onClick={() => setSelectedShowtime(null)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="showtime-timeline-modal-body">
              <div className="showtime-timeline-modal-row">
                <span>Ngày:</span>
                <span>{new Date(selectedShowtime.date).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="showtime-timeline-modal-row">
                <span>Giờ:</span>
                <span>{selectedShowtime.startTime} - {selectedShowtime.endTime}</span>
              </div>
              <div className="showtime-timeline-modal-row">
                <span>Phòng:</span>
                <span>{selectedShowtime.roomName}</span>
              </div>
              <div className="showtime-timeline-modal-row">
                <span>Định dạng:</span>
                <span>{selectedShowtime.format}</span>
              </div>
              <div className="showtime-timeline-modal-row">
                <span>Ngôn ngữ:</span>
                <span>{selectedShowtime.language}</span>
              </div>
            </div>
            <div className="showtime-timeline-modal-footer">
              <button
                className="showtime-timeline-modal-btn showtime-timeline-modal-btn--danger"
                onClick={() => {
                  setSelectedShowtime(null);
                  handleDeleteShowtime(selectedShowtime.showtimeId);
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
