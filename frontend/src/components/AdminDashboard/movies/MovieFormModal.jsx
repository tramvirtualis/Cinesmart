import FormErrorOverlay from './FormErrorOverlay.jsx';
import FormErrorToast from './FormErrorToast.jsx';
import MovieFormFields from './MovieFormFields.jsx';

export default function MovieFormModal({
  showModal,
  setShowModal,
  setPosterPreview,
  editingMovie,
  error,
  setError,
  notification,
  setNotification,
  enumsLoading,
  validationErrors,
  formData,
  setFormData,
  setValidationErrors,
  enums,
  formatGenre,
  handlePosterUpload,
  handleRemovePoster,
  handleSaveMovie,
}) {
  return (
    <>
      {showModal && (
        <div className="movie-modal-overlay" onClick={() => {
          setShowModal(false);
          setPosterPreview('');
        }}>
          <div className="movie-modal" onClick={(e) => e.stopPropagation()}>
            <div className="movie-modal__header">
              <h2>{editingMovie ? 'Chỉnh sửa phim' : 'Thêm phim mới'}</h2>
              <button className="movie-modal__close" onClick={() => {
                setShowModal(false);
                setPosterPreview('');
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="movie-modal__content" style={{ position: 'relative' }}>
              {/* Error Overlay - Hiển thị chồng lên form */}
              <FormErrorOverlay
                error={error}
                setError={setError}
              />
              {/* Notification Toast - Hiển thị trong modal (chỉ cho lỗi, tránh trùng với toast bên ngoài) */}
              <FormErrorToast
                notification={notification}
                setNotification={setNotification}
              />
              {enumsLoading ? (
                <div style={{ 
                  padding: '40px 20px', 
                  textAlign: 'center',
                  color: '#c9c4c5'
                }}>
                  <svg 
                    width="40" 
                    height="40" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2"
                    style={{ 
                      animation: 'spin 1s linear infinite',
                      transformOrigin: 'center',
                      marginBottom: '16px'
                    }}
                  >
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
                    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round"/>
                  </svg>
                  <p>Đang tải dữ liệu...</p>
                </div>
              ) : (
              <MovieFormFields
                validationErrors={validationErrors}
                formData={formData}
                setFormData={setFormData}
                setValidationErrors={setValidationErrors}
                enums={enums}
                formatGenre={formatGenre}
                enumsLoading={enumsLoading}
                handlePosterUpload={handlePosterUpload}
                handleRemovePoster={handleRemovePoster}
              />
              )}
            </div>
            <div className="movie-modal__footer">
              <button className="btn btn--ghost" onClick={() => {
                setShowModal(false);
                setPosterPreview('');
              }}>
                Hủy
              </button>
              <button 
                className="btn btn--primary" 
                onClick={handleSaveMovie}
                disabled={enumsLoading}
              >
                {editingMovie ? 'Cập nhật' : 'Thêm phim'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
