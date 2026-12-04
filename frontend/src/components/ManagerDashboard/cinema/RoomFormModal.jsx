import { ROOM_TYPES } from '../../AdminDashboard/constants';

export default function RoomFormModal({
  showRoomModal,
  setShowRoomModal,
  editingRoom,
  roomFormData,
  setRoomFormData,
  roomHasBookings,
  checkingBookings,
  filterEmptyCellsForDimensions,
  handleSaveRoom,
  savingRoom,
}) {
  return (
    <>
      {showRoomModal && (
        <div className="movie-modal-overlay" onClick={() => setShowRoomModal(false)}>
          <div className="movie-modal" onClick={(e) => e.stopPropagation()}>
            <div className="movie-modal__header">
              <h2>{editingRoom ? 'Chỉnh sửa phòng chiếu' : 'Thêm phòng chiếu'}</h2>
              <button className="movie-modal__close" onClick={() => setShowRoomModal(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="movie-modal__content">
              <div className="movie-form">
                <div className="movie-form__row">
                  <div className="movie-form__group">
                    <label>Tên phòng <span className="required">*</span></label>
                    <input
                      type="text"
                      value={roomFormData.roomName}
                      onChange={(e) => setRoomFormData({ ...roomFormData, roomName: e.target.value })}
                      placeholder="VD: Phòng 1"
                      disabled={editingRoom && (roomHasBookings || checkingBookings)}
                      style={{
                        opacity: editingRoom && (roomHasBookings || checkingBookings) ? 0.6 : 1,
                        cursor: editingRoom && (roomHasBookings || checkingBookings) ? 'not-allowed' : 'text'
                      }}
                    />
                  </div>
                  <div className="movie-form__group">
                    <label>Loại phòng <span className="required">*</span></label>
                    <select
                      value={roomFormData.roomType}
                      disabled={editingRoom && (roomHasBookings || checkingBookings)}
                      style={{
                        opacity: editingRoom && (roomHasBookings || checkingBookings) ? 0.6 : 1,
                        cursor: editingRoom && (roomHasBookings || checkingBookings) ? 'not-allowed' : 'pointer'
                      }}
                      onChange={(e) => {
                        const newType = e.target.value;
                        setRoomFormData(prev => ({
                          ...prev,
                          roomType: newType,
                        }));
                      }}
                    >
                      {ROOM_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="movie-form__row">
                  <div className="movie-form__group">
                    <label>Mô phỏng 360°</label>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="managerRoomPanorama"
                          checked={!roomFormData.hasPanorama}
                          onChange={() => setRoomFormData({ ...roomFormData, hasPanorama: false })}
                        />
                        Không
                      </label>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="managerRoomPanorama"
                          checked={roomFormData.hasPanorama}
                          onChange={() => setRoomFormData({ ...roomFormData, hasPanorama: true })}
                        />
                        Có
                      </label>
                    </div>
                  </div>
                </div>
                <div className="movie-form__row">
                  <div className="movie-form__group">
                    <label>Số hàng <span className="required">*</span></label>
                    <input
                      type="number"
                      value={roomFormData.rows}
                      onChange={(e) => {
                        const rows = parseInt(e.target.value, 10) || 0;
                        setRoomFormData(prev => ({
                          ...prev,
                          rows,
                          emptyCells: filterEmptyCellsForDimensions(prev.emptyCells || [], rows, prev.cols),
                        }));
                      }}
                      min="1"
                      max="26"
                      disabled={editingRoom && (roomHasBookings || checkingBookings)}
                      style={{
                        opacity: editingRoom && (roomHasBookings || checkingBookings) ? 0.6 : 1,
                        cursor: editingRoom && (roomHasBookings || checkingBookings) ? 'not-allowed' : 'text',
                      }}
                    />
                  </div>
                  <div className="movie-form__group">
                    <label>Số cột <span className="required">*</span></label>
                    <input
                      type="number"
                      value={roomFormData.cols}
                      onChange={(e) => {
                        const cols = parseInt(e.target.value, 10) || 0;
                        setRoomFormData(prev => ({
                          ...prev,
                          cols,
                          emptyCells: filterEmptyCellsForDimensions(prev.emptyCells || [], prev.rows, cols),
                        }));
                      }}
                      min="1"
                      max="30"
                      disabled={editingRoom && (roomHasBookings || checkingBookings)}
                      style={{
                        opacity: editingRoom && (roomHasBookings || checkingBookings) ? 0.6 : 1,
                        cursor: editingRoom && (roomHasBookings || checkingBookings) ? 'not-allowed' : 'text',
                      }}
                    />
                  </div>
                </div>
                {editingRoom && (
                  <div className="movie-form__group">
                    {checkingBookings ? (
                      <p className="movie-modal__warning" style={{ color: '#ffd159' }}>
                        🔄 Đang kiểm tra đặt chỗ...
                      </p>
                    ) : roomHasBookings ? (
                      <p className="movie-modal__warning" style={{ color: '#e83b41' }}>
                        ⚠️ Phòng chiếu này đã có đặt chỗ. Không thể chỉnh sửa số hàng/cột. Vẫn có thể đổi Panorama 360°.
                      </p>
                    ) : (
                      <p className="movie-modal__warning">
                        ⚠️ Thay đổi số hàng/cột sẽ xóa toàn bộ ghế hiện tại và tạo lại layout mới.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="movie-modal__footer">
              <button className="btn btn--ghost" onClick={() => setShowRoomModal(false)}>Hủy</button>
              <button 
                type="button"
                className="btn btn--primary" 
                onClick={handleSaveRoom}
                disabled={savingRoom}
              >
                {savingRoom ? 'Đang xử lý...' : (editingRoom ? 'Cập nhật' : 'Thêm phòng')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
