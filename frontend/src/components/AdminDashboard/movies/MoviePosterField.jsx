export default function MoviePosterField({
  handlePosterUpload,
  validationErrors,
  setValidationErrors,
  formData,
  handleRemovePoster,
}) {
  return (
    <>
      <div className="movie-form__group">
        <label>Poster <span className="required">*</span></label>
        <div className="movie-poster-upload">
          <div className="movie-poster-upload__options">
            <label className="movie-poster-upload__btn">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  handlePosterUpload(e);
                  if (validationErrors.poster) {
                    setValidationErrors({ ...validationErrors, poster: null });
                  }
                }}
                style={{ display: 'none' }}
              />
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              Upload từ máy
            </label>
          </div>
          {formData.poster && (
            <div className="movie-poster-upload__preview">
              <img 
                src={formData.poster} 
                alt="Poster preview" 
                className="movie-form__poster-preview" 
              />
              <button
                type="button"
                className="movie-poster-upload__remove"
                onClick={handleRemovePoster}
                title="Xóa poster"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          )}
        </div>
        {validationErrors.poster && (
          <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '8px' }}>
            {validationErrors.poster}
          </div>
        )}
      </div>
    </>
  );
}
