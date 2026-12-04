export default function ReportReviewModal({
  showReportModal,
  setShowReportModal,
  setReportReason,
  setSelectedReviewId,
  reportReason,
  handleSubmitReport,
  reportingReviewId,
  selectedReviewId,
}) {
  return (
    <>
      {showReportModal && (
        <div 
          className="movie-modal-overlay"
          onClick={() => {
            setShowReportModal(false);
            setReportReason('');
            setSelectedReviewId(null);
          }}
        >
          <div 
            className="movie-modal" 
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '500px' }}
          >
            <div className="movie-modal__header">
              <h2>Báo cáo đánh giá</h2>
              <button 
                className="movie-modal__close" 
                onClick={() => {
                  setShowReportModal(false);
                  setReportReason('');
                  setSelectedReviewId(null);
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="movie-modal__content">
              <div className="movie-form">
                <div className="movie-form__group">
                  <label>Vui lòng nhập lý do báo cáo đánh giá này <span className="required">*</span></label>
                  <textarea
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Nhập lý do báo cáo..."
                    rows="5"
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '14px',
                      fontFamily: 'inherit',
                      resize: 'vertical',
                      minHeight: '100px'
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="movie-modal__footer">
              <button 
                className="btn btn--ghost" 
                onClick={() => {
                  setShowReportModal(false);
                  setReportReason('');
                  setSelectedReviewId(null);
                }}
              >
                Hủy
              </button>
              <button 
                className="btn btn--primary" 
                onClick={handleSubmitReport}
                disabled={!reportReason.trim() || reportingReviewId === selectedReviewId}
              >
                {reportingReviewId === selectedReviewId ? 'Đang gửi...' : 'Gửi báo cáo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
