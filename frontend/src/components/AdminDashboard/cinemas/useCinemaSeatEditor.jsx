import { getSeatsForRow } from '../utils';

export default function useCinemaSeatEditor({ cinemas, setCinemas, setSelectedRoom, selectedCinema, selectedRoom, SEAT_TYPE_CYCLE, showNotification }) {
  const patchRoomInState = (cinemaIndex, roomIndex, nextRoom) => {
    const updatedCinemas = [...cinemas];
    const updatedCinema = { ...updatedCinemas[cinemaIndex] };
    const updatedRooms = [...updatedCinema.rooms];
    updatedRooms[roomIndex] = nextRoom;
    updatedCinema.rooms = updatedRooms;
    updatedCinemas[cinemaIndex] = updatedCinema;
    setCinemas(updatedCinemas);
    setSelectedRoom(nextRoom);
  };

  const handleSeatClick = async (seatId) => {
    if (!selectedCinema || !selectedRoom) return;
    const cinemaIndex = cinemas.findIndex(c => c.complexId === selectedCinema.complexId);
    if (cinemaIndex === -1) return;
    const roomIndex = cinemas[cinemaIndex].rooms.findIndex(r => r.roomId === selectedRoom.roomId);
    if (roomIndex === -1) return;
    const room = cinemas[cinemaIndex].rooms[roomIndex];
    const currentSeat = room.seats.find(s => s.seatId === seatId);
    if (!currentSeat || !currentSeat.seatId) return;

    const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');

    const idx = SEAT_TYPE_CYCLE.indexOf(currentSeat.type);
    const nextType =
      idx >= 0
        ? SEAT_TYPE_CYCLE[(idx + 1) % SEAT_TYPE_CYCLE.length]
        : 'VIP';
    patchRoomInState(cinemaIndex, roomIndex, {
      ...room,
      seats: room.seats.map(s => (s.seatId === seatId ? { ...s, type: nextType } : s)),
    });

    try {
      const result = await cinemaRoomService.updateSeatType(seatId, nextType);
      if (!result.success) {
        patchRoomInState(cinemaIndex, roomIndex, {
          ...room,
          seats: room.seats.map(s => (s.seatId === seatId ? { ...currentSeat } : s)),
        });
        showNotification(result.error || 'Không thể cập nhật loại ghế', 'error');
      }
    } catch {
      patchRoomInState(cinemaIndex, roomIndex, {
        ...room,
        seats: room.seats.map(s => (s.seatId === seatId ? { ...currentSeat } : s)),
      });
      showNotification('Có lỗi xảy ra khi cập nhật loại ghế', 'error');
    }
  };

  // Get seat color based on type
  const getSeatColor = (type) => {
    const colorMap = {
      'NORMAL': '#4a90e2',
      'VIP': '#ffd159',
      'COUPLE': '#e83b41'
    };
    return colorMap[type] || '#4a90e2';
  };

  // Render seat layout
  const renderSeatLayout = (room) => {
    if (!room || !room.rows || !room.cols) return null;

    const rows = [];
    for (let i = 0; i < room.rows; i++) {
      rows.push(String.fromCharCode(65 + i));
    }

    return (
      <div className="seat-layout">
        <div className="seat-layout__screen">
          <div className="seat-layout__screen-label">🎬 Màn hình 🎬</div>
        </div>

        <div className="seat-layout__grid">
          {rows.map(rowChar => (
            <div key={rowChar} className="seat-layout__row">
              <div className="seat-layout__row-label" style={{
                minWidth: '32px',
                textAlign: 'center',
                color: '#fff',
                fontWeight: 600,
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px'
              }}>
                {rowChar}
              </div>
              <div className="seat-layout__seats">
                {getSeatsForRow(room, rowChar).map((seat) => {
                  const nextHint = seat.type === 'COUPLE'
                    ? ' — Click: thành Thường'
                    : seat.type === 'VIP'
                      ? ' — Click: thành Đôi'
                      : ' — Click: thành VIP';
                  return (
                    <button
                      key={seat.seatId}
                      type="button"
                      className="seat-button"
                      style={{
                        backgroundColor: getSeatColor(seat.type),
                        borderColor: getSeatColor(seat.type),
                        width: '44px',
                        minWidth: '44px',
                        height: '44px',
                      }}
                      onClick={() => handleSeatClick(seat.seatId)}
                      title={`${seat.row}${seat.column} — ${seat.type === 'NORMAL' ? 'Thường' : seat.type === 'VIP' ? 'VIP' : 'Đôi'}${nextHint}`}
                    >
                      <span className="seat-button__number">{seat.column}</span>
                      {seat.type !== 'NORMAL' && (
                        <span className="seat-button__type">
                          {seat.type === 'COUPLE' ? '💑' : seat.type === 'VIP' ? '⭐' : ''}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="seat-layout__legend">
          <div className="seat-legend">
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: getSeatColor('NORMAL') }}></div>
              <span>Thường → VIP → Đôi → Thường</span>
            </div>
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: getSeatColor('VIP') }}>⭐</div>
              <span>VIP</span>
            </div>
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: getSeatColor('COUPLE'), width: '48px' }}>💑</div>
              <span>Đôi</span>
            </div>
          </div>
        </div>
    </div>
    );
  };


  return {
    renderSeatLayout,
  };
}
