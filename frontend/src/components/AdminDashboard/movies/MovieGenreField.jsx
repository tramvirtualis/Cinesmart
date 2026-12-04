export default function MovieGenreField({
  validationErrors,
  enums,
  formData,
  setFormData,
  setValidationErrors,
  formatGenre,
  enumsLoading,
}) {
  return (
    <>
      <div className="movie-form__group" style={{ gridColumn: '1 / -1' }}>
        <label>Thể loại <span className="required">*</span></label>
        <div style={{
          border: `1px solid ${validationErrors.genre ? '#ff5757' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: '8px',
          padding: '12px',
          backgroundColor: 'rgba(20, 15, 16, 0.5)',
          minHeight: '120px',
          maxHeight: '200px',
          overflowY: 'auto'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '10px'
          }}>
            {enums.genres && enums.genres.length > 0 ? enums.genres.map(genre => {
              const isSelected = formData.genre.includes(genre);
              return (
                <label
                  key={genre}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? 'rgba(123, 97, 255, 0.2)' : 'transparent',
                    border: `1px solid ${isSelected ? 'rgba(123, 97, 255, 0.5)' : 'rgba(255,255,255,0.1)'}`,
                    transition: 'all 0.2s',
                    userSelect: 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    }
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      const newGenres = e.target.checked
                        ? [...formData.genre, genre]
                        : formData.genre.filter(g => g !== genre);
                      setFormData({ ...formData, genre: newGenres });
                      if (validationErrors.genre) {
                        setValidationErrors({ ...validationErrors, genre: null });
                      }
                    }}
                    style={{
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer',
                      accentColor: '#7b61ff'
                    }}
                  />
                  <span style={{
                    fontSize: '14px',
                    color: isSelected ? '#fff' : 'rgba(255,255,255,0.8)',
                    fontWeight: isSelected ? 500 : 400
                  }}>
                    {formatGenre(genre)}
                  </span>
                </label>
              );
            }) : (
              <div style={{ 
                padding: '20px', 
                textAlign: 'center', 
                color: '#c9c4c5',
                gridColumn: '1 / -1'
              }}>
                {enumsLoading ? 'Đang tải...' : 'Không có thể loại nào'}
              </div>
            )}
          </div>
        </div>
        {validationErrors.genre && (
          <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '4px' }}>
            {validationErrors.genre}
          </div>
        )}
        {formData.genre.length > 0 && (
          <div style={{
            marginTop: '8px',
            fontSize: '12px',
            color: 'rgba(255,255,255,0.6)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 12l2 2 4-4"/>
              <circle cx="12" cy="12" r="10"/>
            </svg>
            Đã chọn {formData.genre.length} thể loại: {formData.genre.map(g => formatGenre(g)).join(', ')}
          </div>
        )}
      </div>
    </>
  );
}
