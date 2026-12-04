export default function ShowtimeTopbar({
  navigateDate,
  formatDateLabel,
  dateColumns,
  handleExportToExcel,
  showtimes,
}) {
  return (
    <>
      <div className="showtime-timeline-topbar">
        <div className="showtime-timeline-date-controls">
          <button onClick={() => navigateDate(-1)} className="showtime-timeline-nav-btn" title="Tuần trước">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <div className="showtime-timeline-date-label">
            <div className="showtime-timeline-date-text">Tuần</div>
            <div className="showtime-timeline-date-value">
              {formatDateLabel(dateColumns[0])} - {formatDateLabel(dateColumns[6])}
            </div>
          </div>
          <button onClick={() => navigateDate(1)} className="showtime-timeline-nav-btn" title="Tuần sau">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>

        <div className="showtime-timeline-topbar-right">
          <div className="showtime-timeline-export-group">
            <button
              className="showtime-timeline-export-btn"
              onClick={handleExportToExcel}
              disabled={!showtimes.length}
              title="Xuất lịch ra file Excel"
            >
              Export Excel
          </button>
          </div>
        </div>
      </div>
    </>
  );
}
