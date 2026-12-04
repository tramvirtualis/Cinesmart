export default function BannerFormModal({
  showModal,
  handleCloseModal,
  editingBanner,
  modalBodyRef,
  formData,
  handleChange,
  validationErrors,
  imagePreview,
  setImagePreview,
  setFormData,
  uploadingImage,
  savingBanner,
  handleSave,
}) {
  return (
    <>
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content banner-modal" onClick={(e) => e.stopPropagation()}>
            <div className="banner-modal__header">
              <h3 className="banner-modal__title">
                {editingBanner ? 'Chỉnh sửa Banner' : 'Thêm Banner Mới'}
              </h3>
              <button className="modal-close" onClick={handleCloseModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="banner-modal__body" ref={modalBodyRef}>
              {/* Name Input */}
              <div className="banner-form-group">
                <label className="banner-form-label">
                  Tên Banner <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nhập tên banner"
                  className="banner-form-input"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `1px solid ${validationErrors.name ? '#ff5757' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '8px',
                    backgroundColor: 'rgba(20, 15, 16, 0.5)',
                    color: '#fff',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                  }}
                />
                {validationErrors.name && (
                  <div className="banner-form-error">{validationErrors.name}</div>
                )}
              </div>

              {/* Image Upload */}
              <div className="banner-form-group">
                <label className="banner-form-label">
                  Ảnh Banner <span className="required">*</span>
                </label>
                <div className="banner-upload-area">
                  {imagePreview ? (
                    <div className="banner-preview">
                      <img src={imagePreview} alt="Banner preview" className="banner-preview__image" />
                      <button
                        type="button"
                        className="banner-preview__remove"
                        onClick={() => {
                          setImagePreview('');
                          setFormData({ ...formData, image: '', imageFile: null });
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <label className="banner-upload-label">
                      <input
                        type="file"
                        name="imageFile"
                        accept="image/*"
                        onChange={handleChange}
                        className="banner-upload-input"
                        disabled={uploadingImage}
                      />
                      {uploadingImage ? (
                        <div className="banner-upload-loading">
                          <div className="spinner"></div>
                          <span>Đang upload...</span>
                        </div>
                      ) : (
                        <>
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/>
                            <line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                          <span className="banner-upload-text">
                            Nhấn để chọn ảnh hoặc kéo thả ảnh vào đây
                          </span>
                          <span className="banner-upload-hint">JPG, PNG hoặc GIF (tối đa 5MB)</span>
                        </>
                      )}
                    </label>
                  )}
                </div>
                {validationErrors.image && (
                  <div className="banner-form-error">{validationErrors.image}</div>
                )}
              </div>
            </div>

            <div className="banner-modal__footer">
              <button
                className="btn btn--secondary"
                onClick={handleCloseModal}
                disabled={savingBanner}
              >
                Hủy
              </button>
              <button
                className="btn btn--primary"
                onClick={handleSave}
                disabled={savingBanner || uploadingImage || !formData.name || !formData.image}
              >
                {savingBanner ? (
                  <>
                    <div className="spinner spinner--small"></div>
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <span>{editingBanner ? 'Cập nhật' : 'Tạo mới'}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
