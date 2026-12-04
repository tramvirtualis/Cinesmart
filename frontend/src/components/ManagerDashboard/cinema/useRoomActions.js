import { countSeatsInGrid } from '../../AdminDashboard/utils';

export default function useRoomActions({ roomFormData, showNotification, editingRoom, selectedCinema, savingRoom, setSavingRoom, roomHasBookings, cinemas, setCinemas, onCinemasChange, selectedRoom, setSelectedRoom, setShowRoomModal, setEditingRoom, setDeleteConfirm, deleteConfirm }) {
  const handleSaveRoom = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!roomFormData.roomName || !roomFormData.rows || !roomFormData.cols) {
      showNotification('Vui lòng điền đầy đủ thông tin', 'error');
      return;
    }

    const rowsN = Number(roomFormData.rows);
    const colsN = Number(roomFormData.cols);
    const hasAtLeastOneSeat = editingRoom
      ? countSeatsInGrid(rowsN, colsN, roomFormData.emptyCells) >= 1
      : rowsN >= 1 && colsN >= 1 && rowsN * colsN >= 1;
    if (!hasAtLeastOneSeat) {
      showNotification(
        editingRoom
          ? 'Phòng cần ít nhất một ghế — tăng số hàng/cột'
          : 'Số hàng và số cột phải ≥ 1',
        'error'
      );
      return;
    }

    if (!selectedCinema) {
      showNotification('Vui lòng chọn cụm rạp', 'error');
      return;
    }

    // Prevent multiple calls
    if (savingRoom) {
      return;
    }

    setSavingRoom(true);
    try {
      const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');

      const dimensionsChanged = editingRoom
        && (rowsN !== editingRoom.rows || colsN !== editingRoom.cols);
      const lockedByBookings = Boolean(editingRoom && roomHasBookings);
      const roomData = {
        roomName: roomFormData.roomName.trim(),
        roomType: lockedByBookings ? editingRoom.roomType : roomFormData.roomType,
        hasPanorama: Boolean(roomFormData.hasPanorama),
        cinemaComplexId: selectedCinema.complexId,
        rows: lockedByBookings ? editingRoom.rows : rowsN,
        cols: lockedByBookings ? editingRoom.cols : colsN,
        emptyCells: [],
        resetLayout: Boolean(editingRoom && dimensionsChanged && !lockedByBookings),
      };

      if (editingRoom) {
        // Update existing room
        const result = await cinemaRoomService.updateCinemaRoomManager(editingRoom.roomId, roomData);

        if (result.success) {
          // Reload rooms from API
          const roomsResult = await cinemaRoomService.getRoomsByComplexIdManager(selectedCinema.complexId);
          if (roomsResult.success) {
            const mappedRooms = roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room));

            const cinemaIndex = cinemas.findIndex(c => c.complexId === selectedCinema.complexId);
            if (cinemaIndex !== -1) {
              const updatedCinemas = [...cinemas];
              updatedCinemas[cinemaIndex] = {
                ...updatedCinemas[cinemaIndex],
                rooms: mappedRooms
              };
              setCinemas(updatedCinemas);
              if (onCinemasChange) {
                onCinemasChange(updatedCinemas);
              }
              if (dimensionsChanged) {
                const refreshedRoom = mappedRooms.find(r => r.roomId === editingRoom.roomId);
                if (refreshedRoom && selectedRoom?.roomId === editingRoom.roomId) {
                  setSelectedRoom(refreshedRoom);
                }
              }
            }
          }
          showNotification('Cập nhật phòng chiếu thành công', 'success');
          setShowRoomModal(false);
          setEditingRoom(null);
        } else {
          showNotification(result.error || 'Cập nhật phòng chiếu thất bại', 'error');
        }
      } else {
        // Create new room
        const result = await cinemaRoomService.createCinemaRoomManager(roomData);

        if (result.success) {
          // Reload rooms from API
          const roomsResult = await cinemaRoomService.getRoomsByComplexIdManager(selectedCinema.complexId);
          if (roomsResult.success) {
            const mappedRooms = roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room));

            const cinemaIndex = cinemas.findIndex(c => c.complexId === selectedCinema.complexId);
            if (cinemaIndex !== -1) {
              const updatedCinemas = [...cinemas];
              updatedCinemas[cinemaIndex] = {
                ...updatedCinemas[cinemaIndex],
                rooms: mappedRooms
              };
              setCinemas(updatedCinemas);
              if (onCinemasChange) {
                onCinemasChange(updatedCinemas);
              }
            }
          }
          showNotification('Tạo phòng chiếu thành công', 'success');
          setShowRoomModal(false);
          setEditingRoom(null);
        } else {
          showNotification(result.error || 'Tạo phòng chiếu thất bại', 'error');
        }
      }
    } catch {
      showNotification('Có lỗi xảy ra khi lưu phòng chiếu', 'error');
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDeleteRoom = (cinema, roomId) => {
    const room = cinema.rooms.find(r => r.roomId === roomId);
    setDeleteConfirm({ 
      type: 'room', 
      id: roomId, 
      name: room?.roomName || 'phòng chiếu này',
      cinema: cinema
    });
  };

  const confirmDeleteRoom = async () => {
    if (!deleteConfirm || deleteConfirm.type !== 'room') return;

    try {
      const roomId = deleteConfirm.id;
      const cinema = deleteConfirm.cinema;
      const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');
      const result = await cinemaRoomService.deleteCinemaRoomManager(roomId);

      if (result.success) {
        // Reload rooms from API
        const roomsResult = await cinemaRoomService.getRoomsByComplexIdManager(cinema.complexId);
        if (roomsResult.success) {
          const mappedRooms = roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room));

          const cinemaIndex = cinemas.findIndex(c => c.complexId === cinema.complexId);
          if (cinemaIndex !== -1) {
            const updatedCinemas = [...cinemas];
            updatedCinemas[cinemaIndex] = {
              ...updatedCinemas[cinemaIndex],
              rooms: mappedRooms
            };
            setCinemas(updatedCinemas);
            if (onCinemasChange) {
              onCinemasChange(updatedCinemas);
            }
          }
        }

        if (selectedRoom?.roomId === roomId) {
          setSelectedRoom(null);
        }
        showNotification('Xóa phòng chiếu thành công', 'success');
        setDeleteConfirm(null); // Đóng modal sau khi xóa thành công
      } else {
        showNotification(result.error || 'Xóa phòng chiếu thất bại', 'error');
        setDeleteConfirm(null); // Đóng modal ngay cả khi lỗi
      }
    } catch {
      showNotification('Có lỗi xảy ra khi xóa phòng chiếu', 'error');
      setDeleteConfirm(null); // Đóng modal khi có lỗi
    }
  };


  return {
    handleSaveRoom,
    handleDeleteRoom,
    confirmDeleteRoom,
  };
}
