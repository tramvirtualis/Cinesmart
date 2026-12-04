import { cinemaRoomService } from '../../../services/cinemaRoomService';

export default function CreateShowtimeForm({
  quickCreateData,
  createForm,
  availableRooms,
  rooms,
  setCreateForm,
  creating,
  limitedHour,
  minuteInput,
  updateMinuteValue,
  showNotification,
  availableLanguages,
  movies,
}) {
  return (
    <>
      <div className="showtime-timeline-create-modal-body">
        {quickCreateData && (
          <div style={{ 
            padding: '14px 16px', 
            background: 'rgba(232, 59, 65, 0.15)', 
            border: '1px solid rgba(232, 59, 65, 0.4)', 
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            color: '#f5f5f5'
          }}>
            <strong style={{ color: '#fff', fontWeight: '600' }}>Tạo lịch cho:</strong>{' '}
            <span style={{ color: '#fff' }}>{quickCreateData.movieTitle} - {quickCreateData.date} - {quickCreateData.time}</span>
          </div>
        )}

        <div className="showtime-timeline-create-form-group">
          <label>Chọn phòng *</label>
          {!createForm.movieId && !quickCreateData?.movieId ? (
            <div style={{ 
              padding: '12px', 
              background: '#fff3cd', 
              border: '1px solid #ffc107', 
              borderRadius: '6px',
              fontSize: '14px',
              color: '#856404'
            }}>
              Vui lòng chọn phim trước
            </div>
          ) : availableRooms.length > 0 ? (
            <>
              <select
                value={createForm.roomId || ''}
                onChange={(e) => {
                  const selectedRoomId = e.target.value ? Number(e.target.value) : null;
                  const selectedRoom = rooms.find(r => r.roomId === selectedRoomId);
                  const roomFormat = selectedRoom ? cinemaRoomService.mapRoomTypeFromBackend(selectedRoom.roomType) : '';
                  setCreateForm({ 
                    ...createForm, 
                    roomId: selectedRoomId,
                    format: roomFormat
                  });
                }}
                disabled={creating}
                className="showtime-timeline-create-select"
                style={{
                  borderColor: quickCreateData?.conflictRooms?.length > 0 ? '#ff9800' : undefined
                }}
              >
                <option value="">-- Chọn phòng --</option>
                {availableRooms.map(room => {
                  const isConflict = quickCreateData?.conflictRooms?.includes(room.roomId);
                  return (
                    <option 
                      key={room.roomId} 
                      value={room.roomId}
                      disabled={isConflict} // Disable các phòng có conflict
                      style={{
                        color: isConflict ? '#999' : undefined,
                        backgroundColor: isConflict ? '#f5f5f5' : undefined
                      }}
                    >
                      {room.roomName} ({cinemaRoomService.mapRoomTypeFromBackend(room.roomType)})
                      {isConflict ? ' ⚠️ Trùng lịch' : ''}
                    </option>
                  );
                })}
              </select>
            </>
          ) : (
            <div style={{ 
              padding: '12px', 
              background: '#f8d7da', 
              border: '1px solid #dc3545', 
              borderRadius: '6px',
              fontSize: '14px',
              color: '#721c24'
            }}>
              Không có phòng nào tương thích với định dạng của phim đã chọn.
            </div>
          )}
        </div>

        <div className="showtime-timeline-create-form-row">
          <div className="showtime-timeline-create-form-group">
            <label>Ngày *</label>
            <input
              type="date"
              value={quickCreateData?.date || createForm.startDate}
              onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })}
              disabled={creating || !!quickCreateData}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="showtime-timeline-create-form-group">
            <label>Giờ bắt đầu *</label>
            {createForm.minTime ? (
              <div className="showtime-timeline-minute-picker">
                <div className="showtime-timeline-hour-display">
                  {limitedHour || '--'}
                </div>
                <span className="showtime-timeline-minute-separator">:</span>
            <input
              type="number"
                  min="0"
                  max="59"
                  value={minuteInput}
                  onChange={(e) => updateMinuteValue(e.target.value)}
                  onBlur={(e) => updateMinuteValue(e.target.value)}
                  className="showtime-timeline-minute-input"
              disabled={creating}
            />
                <span className="showtime-timeline-minute-label">phút</span>
          </div>
            ) : (
                <input
                type="time"
                value={createForm.startTime}
                  onChange={(e) => {
                  const newTime = e.target.value;
                  // Validate nếu chọn ngày hôm nay thì giờ phải sau giờ hiện tại
                  if (createForm.startDate === new Date().toISOString().split('T')[0]) {
                    const now = new Date();
                    const selectedDateTime = new Date(`${createForm.startDate}T${newTime}:00`);
                    if (selectedDateTime <= now) {
                      showNotification('Không thể chọn giờ trong quá khứ. Vui lòng chọn giờ sau giờ hiện tại.', 'error');
                      return;
                    }
                  }
                  setCreateForm({ ...createForm, startTime: newTime });
                  }}
                  disabled={creating}
                min="00:00"
                max="23:59"
                step="300"
              />
            )}
            {createForm.minTime && createForm.maxTime && (
              <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                Giới hạn: {createForm.minTime} - {createForm.maxTime}
              </div>
            )}
          </div>
        </div>

        <div className="showtime-timeline-create-form-group">
          <label>Ngôn ngữ *</label>
          <select
            value={createForm.language}
            onChange={(e) => {
              setCreateForm({ ...createForm, language: e.target.value });
            }}
            disabled={creating || !createForm.movieId || availableLanguages.length === 0}
          >
            <option value="">-- Chọn ngôn ngữ --</option>
            {availableLanguages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          {!createForm.movieId && (
            <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
              Vui lòng chọn phim trước
            </div>
          )}
          {createForm.roomId && createForm.format && (
            <div style={{ fontSize: '12px', color: '#1976d2', marginTop: '4px' }}>
              Định dạng: <strong>{createForm.format}</strong> (tự động từ phòng đã chọn)
            </div>
          )}
        </div>

        {createForm.movieId && createForm.roomId && createForm.startDate && createForm.startTime && (
          <div className="showtime-timeline-create-preview">
            <p>Sẽ tạo: <strong>1</strong> lịch chiếu</p>
            <p>Phim: {movies.find(m => String(m.movieId) === createForm.movieId)?.title} - {createForm.startDate} - {createForm.startTime}</p>
          </div>
        )}
      </div>
    </>
  );
}
