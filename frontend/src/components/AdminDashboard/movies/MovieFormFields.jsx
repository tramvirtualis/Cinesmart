import { enumService } from '../../../services/enumService';
import MovieGenreField from './MovieGenreField.jsx';
import MovieFormatLanguageFields from './MovieFormatLanguageFields.jsx';
import MoviePosterField from './MoviePosterField.jsx';

export default function MovieFormFields({
  validationErrors,
  formData,
  setFormData,
  setValidationErrors,
  enums,
  formatGenre,
  enumsLoading,
  handlePosterUpload,
  handleRemovePoster,
}) {
  return (
    <>
      <div className="movie-form">
        {/* Validation errors summary */}
        {Object.keys(validationErrors).length > 0 && (
          <div style={{
            padding: '12px 16px',
            marginBottom: '20px',
            backgroundColor: 'rgba(255, 87, 87, 0.1)',
            border: '1px solid rgba(255, 87, 87, 0.3)',
            borderRadius: '8px',
            color: '#ff5757',
            fontSize: '14px'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '8px' }}>Vui lòng kiểm tra các trường sau:</div>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              {Object.values(validationErrors).map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="movie-form__row">
          <div className="movie-form__group">
            <label>Tên phim <span className="required">*</span></label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                if (validationErrors.title) {
                  setValidationErrors({ ...validationErrors, title: null });
                }
              }}
              placeholder="Nhập tên phim"
              style={{
                borderColor: validationErrors.title ? '#ff5757' : undefined
              }}
            />
            {validationErrors.title && (
              <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors.title}
              </div>
            )}
          </div>
          <MovieGenreField
            validationErrors={validationErrors}
            enums={enums}
            formData={formData}
            setFormData={setFormData}
            setValidationErrors={setValidationErrors}
            formatGenre={formatGenre}
            enumsLoading={enumsLoading}
          />
        </div>
        <div className="movie-form__row">
          <div className="movie-form__group">
            <label>Thời lượng (phút) <span className="required">*</span></label>
            <input
              type="number"
              value={formData.duration}
              onChange={(e) => {
                setFormData({ ...formData, duration: e.target.value });
                if (validationErrors.duration) {
                  setValidationErrors({ ...validationErrors, duration: null });
                }
              }}
              placeholder="VD: 120"
              min="1"
              style={{
                borderColor: validationErrors.duration ? '#ff5757' : undefined
              }}
            />
            {validationErrors.duration && (
              <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors.duration}
              </div>
            )}
          </div>
          <div className="movie-form__group">
            <label>Ngày phát hành <span className="required">*</span></label>
            <input
              type="date"
              value={formData.releaseDate}
              onChange={(e) => {
                setFormData({ ...formData, releaseDate: e.target.value });
                if (validationErrors.releaseDate) {
                  setValidationErrors({ ...validationErrors, releaseDate: null });
                }
              }}
              style={{
                borderColor: validationErrors.releaseDate ? '#ff5757' : undefined
              }}
            />
            {validationErrors.releaseDate && (
              <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors.releaseDate}
              </div>
            )}
          </div>
        </div>
        <div className="movie-form__row">
          <div className="movie-form__group">
            <label>Độ tuổi <span className="required">*</span></label>
            <select
              value={formData.ageRating}
              onChange={(e) => {
                setFormData({ ...formData, ageRating: e.target.value });
                if (validationErrors.ageRating) {
                  setValidationErrors({ ...validationErrors, ageRating: null });
                }
              }}
              style={{
                borderColor: validationErrors.ageRating ? '#ff5757' : undefined
              }}
            >
              <option value="">Chọn độ tuổi</option>
              {enums.ageRatings && enums.ageRatings.length > 0 ? enums.ageRatings.map(rating => {
                const displayValue = enumService.mapAgeRatingToDisplay(rating);
                return (
                  <option key={rating} value={displayValue}>{displayValue}</option>
                );
              }) : (
                <option value="" disabled>Đang tải...</option>
              )}
            </select>
            {validationErrors.ageRating && (
              <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors.ageRating}
              </div>
            )}
          </div>
          <div className="movie-form__group">
            <label>Đánh dấu kết thúc</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={formData.status === 'ENDED'}
                  onChange={(e) => {
                    setFormData({ 
                      ...formData, 
                      status: e.target.checked ? 'ENDED' : '' 
                    });
                  }}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent, #e11b22)' }}
                />
                <span>Đánh dấu phim đã kết thúc</span>
              </label>
            </div>
            {formData.status === 'ENDED' && (
              <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                Phim sẽ được đánh dấu là đã kết thúc
              </div>
            )}
          </div>
        </div>
        <MovieFormatLanguageFields
          enums={enums}
          formData={formData}
          setFormData={setFormData}
          validationErrors={validationErrors}
          setValidationErrors={setValidationErrors}
          enumsLoading={enumsLoading}
        />
        <div className="movie-form__row">
          <div className="movie-form__group">
            <label>Đạo diễn <span className="required">*</span></label>
            <input
              type="text"
              value={formData.director}
              onChange={(e) => {
                setFormData({ ...formData, director: e.target.value });
                if (validationErrors.director) {
                  setValidationErrors({ ...validationErrors, director: null });
                }
              }}
              placeholder="Nhập tên đạo diễn"
              style={{
                borderColor: validationErrors.director ? '#ff5757' : undefined
              }}
            />
            {validationErrors.director && (
              <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors.director}
              </div>
            )}
          </div>
          <div className="movie-form__group">
            <label>Diễn viên <span className="required">*</span></label>
            <input
              type="text"
              value={formData.actor}
              onChange={(e) => {
                setFormData({ ...formData, actor: e.target.value });
                if (validationErrors.actor) {
                  setValidationErrors({ ...validationErrors, actor: null });
                }
              }}
              placeholder="Nhập tên diễn viên (phân cách bằng dấu phẩy)"
              style={{
                borderColor: validationErrors.actor ? '#ff5757' : undefined
              }}
            />
            {validationErrors.actor && (
              <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
                {validationErrors.actor}
              </div>
            )}
          </div>
        </div>
        <div className="movie-form__group">
          <label>Mô tả</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Nhập mô tả phim"
            rows="4"
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#1a1a1a',
              fontSize: '14px',
              fontFamily: 'inherit',
              resize: 'vertical',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#7b61ff'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'}
          />
        </div>
        <MoviePosterField
          handlePosterUpload={handlePosterUpload}
          validationErrors={validationErrors}
          setValidationErrors={setValidationErrors}
          formData={formData}
          handleRemovePoster={handleRemovePoster}
        />
        <div className="movie-form__group">
          <label>URL Trailer (YouTube)</label>
          <input
            type="url"
            value={formData.trailerURL}
            onChange={(e) => setFormData({ ...formData, trailerURL: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>
      </div>
    </>
  );
}
