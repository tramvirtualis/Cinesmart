import { isPanoramaEnabled } from '../../services/cinemaRoomService';
import { seatHoldService } from '../../services/seatHoldService';
import { hasPanoramaForSeat, loadPanoramaManifest } from '../../features/seat360/services/panoramaLoader';
import { useSeat360Store } from '../../features/seat360/store/seat360Store';
import { getSeatsForRow } from '../AdminDashboard/utils';

export default function useSeatSelection({ isUserBlocked, setShowBlockedModal, bookedSeatsForShowtime, temporarilySelectedSeats, selectedSeats, setSelectedSeats, selectedShowtime, setTemporarilySelectedSeats, selectedRoom }) {
  const getSeatColor = (type, isBooked, isSelected, isTemporarilySelected) => {
    if (isBooked) return '#666666'; // Gray for booked seats
    if (isSelected) return '#4caf50'; // Green for user's selected seats
    if (isTemporarilySelected) return '#ff9800'; // Orange for temporarily selected by others
    const colorMap = {
      'NORMAL': '#4a90e2',
      'VIP': '#ffd159',
      'COUPLE': '#e83b41'
    };
    return colorMap[type] || '#4a90e2';
  };

  const handleSeatClick = (seatId) => {
    if (isUserBlocked) {
      setShowBlockedModal(true);
      return;
    }
    if (bookedSeatsForShowtime.has(seatId)) return; // Can't select booked seats
    if (temporarilySelectedSeats.has(seatId) && !selectedSeats.includes(seatId)) {
      // Can't select seats that are temporarily selected by others (unless it's already selected by this user)
      return;
    }

    const wasSelected = selectedSeats.includes(seatId);

    // Update local state (optimistic) — backend quyết định ai giữ ghế
    setSelectedSeats(prev => {
      if (wasSelected) {
        return prev.filter(id => id !== seatId);
      } else {
        return [...prev, seatId];
      }
    });

    if (selectedShowtime && selectedShowtime.showtimeId) {
      const showtimeId = selectedShowtime.showtimeId;
      if (wasSelected) {
        seatHoldService.release(showtimeId, seatId);
      } else {
        seatHoldService.hold(showtimeId, seatId).then(result => {
          if (!result.success) {
            // Người khác đã giữ trước — hoàn tác và đánh dấu ghế đang được giữ
            setSelectedSeats(prev => prev.filter(id => id !== seatId));
            setTemporarilySelectedSeats(prev => new Set(prev).add(seatId));
            alert(result.error);
          }
        });
      }
    }

    // Đồng bộ panorama khi modal 360° đang mở (chỉ phòng có panorama NORMAL)
    const { isOpen, setPreviewSeat } = useSeat360Store.getState();
    if (isOpen && isPanoramaEnabled(selectedRoom)) {
      loadPanoramaManifest(selectedRoom.roomType)
        .then(() => {
          if (hasPanoramaForSeat(seatId)) {
            setPreviewSeat(seatId);
          }
        })
        .catch(() => {});
    }
  };

  const handleOpenSeat360 = async () => {
    const lastSelected =
      selectedSeats.length > 0 ? selectedSeats[selectedSeats.length - 1] : null;
    let seatToPreview = null;

    if (isPanoramaEnabled(selectedRoom) && lastSelected) {
      try {
        await loadPanoramaManifest(selectedRoom.roomType);
        if (hasPanoramaForSeat(lastSelected)) {
          seatToPreview = lastSelected;
        }
      } catch {
        seatToPreview = null;
      }
    }

    useSeat360Store.getState().open(seatToPreview);
  };

  const renderSeatLayout = () => {
    if (!selectedRoom) return null;

    const rowChars = [];
    for (let i = 0; i < selectedRoom.rows; i++) {
      rowChars.push(String.fromCharCode(65 + i));
    }

    return (
      <div className="seat-layout">
        <div className="seat-layout__screen">
          <div className="seat-layout__screen-label">🎬 Màn hình 🎬</div>
          <button
            type="button"
            onClick={handleOpenSeat360}
            className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-sm font-bold text-black shadow-lg transition hover:scale-105 active:scale-95"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {isPanoramaEnabled(selectedRoom) ? 'Xem góc nhìn ghế 360°' : 'Xem sơ đồ ghế'}
          </button>
        </div>

        <div className="seat-layout__grid">
          {rowChars.map(row => (
            <div key={row} className="seat-layout__row">
              <div className="seat-layout__row-label">{row}</div>
              <div className="seat-layout__seats">
                {getSeatsForRow(selectedRoom, row).map((seat) => {
                  const isCouple = seat.type === 'COUPLE';
                  const isBooked = bookedSeatsForShowtime.has(seat.seatId);
                  const isSelected = selectedSeats.includes(seat.seatId);
                  const isTemporarilySelected = temporarilySelectedSeats.has(seat.seatId) && !isSelected;
                  const isDisabled = isBooked || isTemporarilySelected;

                  return (
                    <button
                      key={seat.seatId}
                      type="button"
                      className={`seat-button ${isCouple ? 'seat-button--couple' : ''} ${isBooked ? 'seat-button--booked' : ''} ${isSelected ? 'seat-button--selected' : ''} ${isTemporarilySelected ? 'seat-button--temporarily-selected' : ''}`}
                      style={{
                        backgroundColor: getSeatColor(seat.type, isBooked, isSelected, isTemporarilySelected),
                        borderColor: isBooked ? '#666' : (isSelected ? '#4caf50' : (isTemporarilySelected ? '#ff9800' : getSeatColor(seat.type, false, false, false))),
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        opacity: isBooked ? 0.5 : (isTemporarilySelected ? 0.7 : 1),
                      }}
                      onClick={() => handleSeatClick(seat.seatId)}
                      disabled={isDisabled}
                      title={`${seat.seatId} - ${seat.type === 'NORMAL' ? 'Thường' : seat.type === 'VIP' ? 'VIP' : 'Đôi'}${isBooked ? ' (Đã đặt)' : (isTemporarilySelected ? ' (Đang được chọn)' : '')}`}
                    >
                      <span className="seat-button__number">{seat.column}</span>
                      <span className="seat-button__type">
                        {seat.type === 'COUPLE' ? '💑' : seat.type === 'VIP' ? '⭐' : ''}
                      </span>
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
              <div className="seat-legend__color" style={{ backgroundColor: '#4a90e2' }}></div>
              <span>Thường</span>
            </div>
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: '#ffd159' }}>⭐</div>
              <span>VIP</span>
            </div>
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: '#e83b41', width: '48px' }}>💑</div>
              <span>Đôi</span>
            </div>
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: '#666666' }}>X</div>
              <span>Đã đặt</span>
            </div>
            <div className="seat-legend__item">
              <div className="seat-legend__color" style={{ backgroundColor: '#4caf50', border: '2px solid #fff' }}>✓</div>
              <span>Đã chọn</span>
            </div>
          </div>
        </div>
      </div>
    );
  };


  return {
    getSeatColor,
    handleSeatClick,
    renderSeatLayout,
  };
}
