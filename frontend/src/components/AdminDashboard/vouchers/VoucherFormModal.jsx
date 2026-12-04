export default function VoucherFormModal({
  showModal,
  savingVoucher,
  setShowModal,
  setImagePreview,
  setValidationErrors,
  setError,
  editingVoucher,
  error,
  validationErrors,
  handleSave,
  formData,
  setFormData,
  enums,
  onUploadImage,
  imagePreview,
  enumsLoading,
}) {
  return (
    <>
      {showModal && (
        <div className="movie-modal-overlay" onClick={() => { if (!savingVoucher) { setShowModal(false); setImagePreview(''); setValidationErrors({}); setError(null); } }}>
          <div className="movie-modal" onClick={(e) => e.stopPropagation()}>
            <div className="movie-modal__header">
              <h2>{editingVoucher ? 'Chỉnh sửa voucher' : 'Tạo voucher'}</h2>
              <button className="movie-modal__close" onClick={() => { if (!savingVoucher) { setShowModal(false); setImagePreview(''); setValidationErrors({}); setError(null); } }} disabled={savingVoucher}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="movie-modal__content">
              {/* Error in modal */}
              {error && (
                <div style={{
                  padding: '12px 16px',
                  background: 'rgba(244, 67, 54, 0.1)',
                  color: '#f44336',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  border: '1px solid rgba(244, 67, 54, 0.2)',
                  fontSize: '14px'
                }}>
                  {error}
                </div>
              )}

              {/* Validation errors */}
              {Object.keys(validationErrors).length > 0 && (
                <div style={{
                  padding: '12px 16px',
                  background: 'rgba(255, 152, 0, 0.1)',
                  color: '#ff9800',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  border: '1px solid rgba(255, 152, 0, 0.2)',
                  fontSize: '14px'
                }}>
                  <div style={{ fontWeight: 600, marginBottom: '8px' }}>Vui lòng sửa các lỗi sau:</div>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {Object.entries(validationErrors).map(([field, message]) => (
                      <li key={field}>{message}</li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleSave} className="movie-form">
                <div className="movie-form__row">
                  <div className="movie-form__group">
                    <label>Tên voucher <span className="required">*</span></label>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={savingVoucher}
                      style={{ borderColor: validationErrors.name ? '#f44336' : undefined }}
                    />
                    {validationErrors.name && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.name}</span>}
                  </div>
                  <div className="movie-form__group">
                    <label>Mã <span className="required">*</span></label>
                    <input
                      name="code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      disabled={savingVoucher || editingVoucher !== null}
                      style={{ borderColor: validationErrors.code ? '#f44336' : undefined }}
                    />
                    {validationErrors.code && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.code}</span>}
                  </div>
                </div>
                <div className="movie-form__group">
                  <label>Mô tả</label>
                  <input
                    name="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={savingVoucher}
                    style={{ borderColor: validationErrors.description ? '#f44336' : undefined }}
                  />
                  {validationErrors.description && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.description}</span>}
                </div>
                <div className="movie-form__row">
                  <div className="movie-form__group">
                    <label>Loại giảm <span className="required">*</span></label>
                    <select
                      name="discountType"
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                      disabled={savingVoucher}
                      style={{ borderColor: validationErrors.discountType ? '#f44336' : undefined }}
                    >
                      {enums.discountTypes?.map(type => {
                        const displayType = type === 'VALUE' ? 'AMOUNT' : type;
                        const displayLabel = type === 'PERCENT' ? 'Phần trăm (%)' : 'Số tiền (đ)';
                        return (
                          <option key={type} value={displayType}>{displayLabel}</option>
                        );
                      })}
                    </select>
                    {validationErrors.discountType && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.discountType}</span>}
                  </div>
                  <div className="movie-form__group">
                    <label>Giá trị <span className="required">*</span></label>
                    <input
                      name="discountValue"
                      type="number"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                      min="0"
                      step="0.01"
                      disabled={savingVoucher}
                      style={{ borderColor: validationErrors.discountValue ? '#f44336' : undefined }}
                    />
                    {validationErrors.discountValue && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.discountValue}</span>}
                  </div>
                  <div className="movie-form__group">
                    <label>Giảm tối đa</label>
                    <input
                      name="maxDiscount"
                      type="number"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      min="0"
                      step="0.01"
                      disabled={savingVoucher}
                      style={{ borderColor: validationErrors.maxDiscount ? '#f44336' : undefined }}
                    />
                    {validationErrors.maxDiscount && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.maxDiscount}</span>}
                  </div>
                </div>
                <div className="movie-form__row">
                  <div className="movie-form__group">
                    <label>Đơn tối thiểu</label>
                    <input
                      name="minOrder"
                      type="number"
                      value={formData.minOrder}
                      onChange={(e) => setFormData({ ...formData, minOrder: e.target.value })}
                      min="0"
                      step="0.01"
                      disabled={savingVoucher}
                      style={{ borderColor: validationErrors.minOrder ? '#f44336' : undefined }}
                    />
                    {validationErrors.minOrder && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.minOrder}</span>}
                  </div>
                  <div className="movie-form__group">
                    <label>Ngày bắt đầu <span className="required">*</span></label>
                    <input
                      name="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      disabled={savingVoucher}
                      min={`${new Date().getFullYear()}-01-01`}
                      max={`${new Date().getFullYear() + 10}-12-31`}
                      style={{ borderColor: validationErrors.startDate ? '#f44336' : undefined }}
                    />
                    {validationErrors.startDate && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.startDate}</span>}
                  </div>
                  <div className="movie-form__group">
                    <label>Ngày kết thúc <span className="required">*</span></label>
                    <input
                      name="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      disabled={savingVoucher}
                      min={formData.startDate || `${new Date().getFullYear()}-01-01`}
                      max={`${new Date().getFullYear() + 10}-12-31`}
                      style={{ borderColor: validationErrors.endDate ? '#f44336' : undefined }}
                    />
                    {validationErrors.endDate && <span style={{ color: '#f44336', fontSize: '12px', marginTop: '4px', display: 'block' }}>{validationErrors.endDate}</span>}
                  </div>
                </div>
                <div className="movie-form__group">
                  <label>Ảnh voucher</label>
                  <div className="movie-poster-upload">
                    <div className="movie-poster-upload__options">
                      <label className="movie-poster-upload__btn" style={{ opacity: savingVoucher ? 0.5 : 1, cursor: savingVoucher ? 'not-allowed' : 'pointer' }}>
                        <input type="file" accept="image/*" onChange={onUploadImage} style={{ display: 'none' }} disabled={savingVoucher} />
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        Upload ảnh từ máy
                      </label>
                    </div>
                    {(imagePreview || formData.image) && (
                      <div className="movie-poster-upload__preview" style={{ width: '100%', height: '180px', marginTop: '12px' }}>
                        <img
                          src={imagePreview || formData.image}
                          alt="Voucher preview"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="movie-form__group">
                  <label>Phạm vi áp dụng <span className="required">*</span></label>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: savingVoucher ? 'not-allowed' : 'pointer', opacity: savingVoucher ? 0.5 : 1 }}>
                      <input
                        type="radio"
                        name="voucherScope"
                        checked={formData.scope === 'PUBLIC'}
                        onChange={() => setFormData({ ...formData, scope: 'PUBLIC', isPublic: true })}
                        disabled={savingVoucher}
                      />
                      CÔNG KHAI
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: savingVoucher ? 'not-allowed' : 'pointer', opacity: savingVoucher ? 0.5 : 1 }}>
                      <input
                        type="radio"
                        name="voucherScope"
                        checked={formData.scope === 'PRIVATE'}
                        onChange={() => setFormData({ ...formData, scope: 'PRIVATE', isPublic: false })}
                        disabled={savingVoucher}
                      />
                      RIÊNG TƯ
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: savingVoucher ? 'not-allowed' : 'pointer', opacity: savingVoucher ? 0.5 : 1 }}>
                      <input
                        type="radio"
                        name="voucherScope"
                        checked={formData.scope === 'SILVER'}
                        onChange={() => setFormData({ ...formData, scope: 'SILVER', isPublic: false })}
                        disabled={savingVoucher}
                      />
                      HẠNG BẠC
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: savingVoucher ? 'not-allowed' : 'pointer', opacity: savingVoucher ? 0.5 : 1 }}>
                      <input
                        type="radio"
                        name="voucherScope"
                        checked={formData.scope === 'GOLD'}
                        onChange={() => setFormData({ ...formData, scope: 'GOLD', isPublic: false })}
                        disabled={savingVoucher}
                      />
                      HẠNG VÀNG
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: savingVoucher ? 'not-allowed' : 'pointer', opacity: savingVoucher ? 0.5 : 1 }}>
                      <input
                        type="radio"
                        name="voucherScope"
                        checked={formData.scope === 'PLATINUM'}
                        onChange={() => setFormData({ ...formData, scope: 'PLATINUM', isPublic: false })}
                        disabled={savingVoucher}
                      />
                      HẠNG BẠCH KIM
                    </label>
                  </div>
                </div>
              </form>
            </div>
            <div className="movie-modal__footer">
              <button className="btn btn--ghost" onClick={() => { if (!savingVoucher) { setShowModal(false); setImagePreview(''); setValidationErrors({}); setError(null); } }} disabled={savingVoucher}>
                Hủy
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleSave}
                disabled={savingVoucher || enumsLoading}
              >
                {savingVoucher ? (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>
                      <circle cx="12" cy="12" r="10" strokeDasharray="31.416" strokeDashoffset="31.416">
                        <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416;0 31.416" repeatCount="indefinite"/>
                        <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416;-31.416" repeatCount="indefinite"/>
                      </circle>
                    </svg>
                    Đang lưu...
                  </>
                ) : (
                  editingVoucher ? 'Cập nhật' : 'Tạo voucher'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
