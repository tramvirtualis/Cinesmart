import { enumService } from '../../../services/enumService';

export default function MovieFormatLanguageFields({
  enums,
  formData,
  setFormData,
  validationErrors,
  setValidationErrors,
  enumsLoading,
}) {
  return (
    <>
      <div className="movie-form__row">
        <div className="movie-form__group">
          <label>Định dạng <span className="required">*</span></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {enums.roomTypes && enums.roomTypes.length > 0 ? enums.roomTypes.map(roomType => {
              const displayFmt = enumService.mapRoomTypeToDisplay(roomType);
              const active = formData.formats.includes(displayFmt);
              return (
                <button
                  type="button"
                  key={roomType}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const exists = formData.formats.includes(displayFmt);
                    setFormData({
                      ...formData,
                      formats: exists ? formData.formats.filter(f => f !== displayFmt) : [...formData.formats, displayFmt]
                    });
                    if (validationErrors.formats) {
                      setValidationErrors({ ...validationErrors, formats: null });
                    }
                  }}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: `2px solid ${active ? '#7b61ff' : 'rgba(255, 255, 255, 0.2)'}`,
                    background: active ? 'rgba(123, 97, 255, 0.2)' : 'rgba(20, 15, 16, 0.8)',
                    color: active ? '#fff' : '#c9c4c5',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: active ? 600 : 400,
                    transition: 'all 0.2s',
                    outline: 'none'
                  }}
                  onMouseOver={(e) => {
                    if (!active) {
                      e.target.style.background = 'rgba(123, 97, 255, 0.1)';
                      e.target.style.borderColor = 'rgba(123, 97, 255, 0.5)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!active) {
                      e.target.style.background = 'rgba(20, 15, 16, 0.8)';
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                    }
                  }}
                >
                  {displayFmt}
                </button>
              );
            }) : (
              <div style={{ 
                padding: '20px', 
                textAlign: 'center', 
                color: '#c9c4c5',
                width: '100%'
              }}>
                {enumsLoading ? 'Đang tải...' : 'Không có định dạng nào'}
              </div>
            )}
          </div>
          {validationErrors.formats && (
            <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '8px' }}>
              {validationErrors.formats}
            </div>
          )}
        </div>
        <div className="movie-form__group">
          <label>Ngôn ngữ <span className="required">*</span></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {enums.languages && enums.languages.length > 0 ? enums.languages.map(lang => {
              const active = formData.languages.includes(lang);
              return (
                <button
                  type="button"
                  key={lang}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const exists = formData.languages.includes(lang);
                    setFormData({
                      ...formData,
                      languages: exists ? formData.languages.filter(l => l !== lang) : [...formData.languages, lang]
                    });
                    if (validationErrors.languages) {
                      setValidationErrors({ ...validationErrors, languages: null });
                    }
                  }}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: `2px solid ${active ? '#7b61ff' : 'rgba(255, 255, 255, 0.2)'}`,
                    background: active ? 'rgba(123, 97, 255, 0.2)' : 'rgba(20, 15, 16, 0.8)',
                    color: active ? '#fff' : '#c9c4c5',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: active ? 600 : 400,
                    transition: 'all 0.2s',
                    outline: 'none'
                  }}
                  onMouseOver={(e) => {
                    if (!active) {
                      e.target.style.background = 'rgba(123, 97, 255, 0.1)';
                      e.target.style.borderColor = 'rgba(123, 97, 255, 0.5)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!active) {
                      e.target.style.background = 'rgba(20, 15, 16, 0.8)';
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                    }
                  }}
                >
                  {lang}
                </button>
              );
            }) : (
              <div style={{ 
                padding: '20px', 
                textAlign: 'center', 
                color: '#c9c4c5',
                width: '100%'
              }}>
                {enumsLoading ? 'Đang tải...' : 'Không có ngôn ngữ nào'}
              </div>
            )}
          </div>
          {validationErrors.languages && (
            <div style={{ color: '#ff5757', fontSize: '12px', marginTop: '8px' }}>
              {validationErrors.languages}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
