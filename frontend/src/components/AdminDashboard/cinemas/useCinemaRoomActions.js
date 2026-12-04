import { computeUserExtraEmptyFromRoom, countSeatsInGrid } from '../utils';

export default function useCinemaRoomActions({ setEditingRoom, setRoomFormData, setSelectedCinema, setRoomHasBookings, setShowRoomModal, setCheckingBookings, roomFormData, showNotification, editingRoom, selectedCinema, loading, setLoading, roomHasBookings, cinemas, setCinemas, onCinemasChange, selectedRoom, setSelectedRoom, setDeleteConfirm, deleteConfirm }) {
  // Handle room operations
  const handleAddRoom = (cinema) => {
    setEditingRoom(null);
    setRoomFormData({ roomName: '', roomType: '2D', hasPanorama: false, rows: 10, cols: 12, emptyCells: [] });
    setSelectedCinema(cinema);
    setRoomHasBookings(false);
    setShowRoomModal(true);
  };

  const handleEditRoom = async (cinema, room) => {
    setEditingRoom(room);
    setSelectedCinema(cinema);
    setRoomFormData({
      roomName: room.roomName,
      roomType: room.roomType,
      hasPanorama: room.hasPanorama || false,
      rows: room.rows,
      cols: room.cols,
      emptyCells: computeUserExtraEmptyFromRoom(room),
    });

    // Kiểm tra xem phòng có đặt chỗ không
    setCheckingBookings(true);
    try {
      const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');
      const result = await cinemaRoomService.checkRoomHasBookings(room.roomId);
      if (result.success) {
        setRoomHasBookings(result.hasBookings);
      } else {
        setRoomHasBookings(false);
      }
    } catch (error) {
      console.error('Error checking bookings:', error);
      setRoomHasBookings(false);
    } finally {
      setCheckingBookings(false);
    }

    setShowRoomModal(true);
  };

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
    if (loading) {
      return;
    }

    setLoading(true);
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
        const result = await cinemaRoomService.updateCinemaRoom(editingRoom.roomId, roomData);

        if (result.success) {
          // Reload rooms from API
          const roomsResult = await cinemaRoomService.getRoomsByComplexId(selectedCinema.complexId);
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
        const result = await cinemaRoomService.createCinemaRoom(roomData);

        if (result.success) {
          // Reload rooms from API
          const roomsResult = await cinemaRoomService.getRoomsByComplexId(selectedCinema.complexId);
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
      setLoading(false);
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

    setLoading(true);
    const roomId = deleteConfirm.id;
    const cinema = deleteConfirm.cinema;
    try {
      const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');
      const result = await cinemaRoomService.deleteCinemaRoom(roomId);

      if (result.success) {
        // Reload rooms from API
        const roomsResult = await cinemaRoomService.getRoomsByComplexId(cinema.complexId);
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
        setDeleteConfirm(null);
        showNotification('Xóa phòng chiếu thành công', 'success');
      } else {
        setDeleteConfirm(null); // Đóng modal khi xóa thất bại
        showNotification(result.error || 'Xóa phòng chiếu thất bại', 'error');
      }
    } catch (error) {
      setDeleteConfirm(null); // Đóng modal khi có lỗi
      showNotification(error.message || 'Có lỗi xảy ra khi xóa phòng chiếu', 'error');
    } finally {
      setLoading(false);
    }
  };


  return {
    handleAddRoom,
    handleEditRoom,
    handleSaveRoom,
    handleDeleteRoom,
    confirmDeleteRoom,
  };
}
