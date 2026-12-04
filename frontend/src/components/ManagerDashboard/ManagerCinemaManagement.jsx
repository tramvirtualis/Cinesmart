import React, { useState, useEffect } from 'react';
import { computeUserExtraEmptyFromRoom, filterEmptyCellsForDimensions } from '../AdminDashboard/utils';
import ConfirmDeleteModal from '../Common/ConfirmDeleteModal';
import CinemaRoomsPanel from './cinema/CinemaRoomsPanel.jsx';
import SeatLayoutPanel from './cinema/SeatLayoutPanel.jsx';
import ShowtimeModal from './cinema/ShowtimeModal.jsx';
import NotificationToast from './cinema/NotificationToast.jsx';
import RoomFormModal from './cinema/RoomFormModal.jsx';
import useSeatEditor from './cinema/useSeatEditor.jsx';
import useShowtimeConflicts from './cinema/useShowtimeConflicts';
import useRoomActions from './cinema/useRoomActions';
import useRoomShowtimes from './cinema/useRoomShowtimes';

// Full Cinema Management (copied and adapted from Admin) scoped for manager
function ManagerCinemaManagement({ cinemas: initialCinemasList, onCinemasChange }) {
  const [cinemas, setCinemas] = useState(initialCinemasList);
  const [selectedCinema, setSelectedCinema] = useState(initialCinemasList[0] || null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showShowtimeModal, setShowShowtimeModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [editingShowtime, setEditingShowtime] = useState(null);
  const [roomFormData, setRoomFormData] = useState({
    roomName: '',
    roomType: '2D',
    hasPanorama: false,
    rows: 10,
    cols: 12,
    emptyCells: [],
  });
  const [showtimeForm, setShowtimeForm] = useState({
    movieId: '',
    date: '',
    startTime: '',
    language: 'Phụ đề',
    format: '2D'
  });
  const [savingRoom, setSavingRoom] = useState(false);
  const [roomHasBookings, setRoomHasBookings] = useState(false);
  const [checkingBookings, setCheckingBookings] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [movies, setMovies] = useState([]);
  const [, setLoadingMovies] = useState(false);
  const [, setShowtimeConflict] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loadingShowtimes, setLoadingShowtimes] = useState(false);

  // Notification system
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Helper function to truncate movie title
  const truncateTitle = (title, maxLength = 19) => {
    if (!title) return '';
    const trimmed = title.trim();
    console.log('Truncating:', trimmed, 'Length:', trimmed.length, 'MaxLength:', maxLength);
    if (trimmed.length <= maxLength) {
      console.log('No truncation needed, returning:', trimmed);
      return trimmed;
    }
    const result = trimmed.substring(0, maxLength).trim() + '...';
    console.log('Truncated to:', result);
    return result;
  };

  // Use ref to track if we've already loaded rooms to prevent infinite loop
  const hasLoadedRoomsRef = React.useRef(false);
  const lastInitialCinemasListRef = React.useRef(null);
  const prevCinemasRef = React.useRef(null);

  useEffect(() => {
    // Only call onCinemasChange if cinemas actually changed
    // Compare by complexIds to avoid unnecessary calls
    const currentComplexIds = cinemas?.map(c => c.complexId).sort().join(',') || '';
    const prevComplexIds = prevCinemasRef.current || '';
    
    if (currentComplexIds !== prevComplexIds && onCinemasChange) {
      onCinemasChange(cinemas);
      prevCinemasRef.current = currentComplexIds;
    }
  }, [cinemas, onCinemasChange]);

  useEffect(() => {
    // Check if initialCinemasList actually changed (by comparing complexIds)
    const currentComplexIds = initialCinemasList?.map(c => c.complexId).sort().join(',') || '';
    const lastComplexIds = lastInitialCinemasListRef.current || '';
    
    // Only reload if complexIds changed or if we haven't loaded yet
    if (currentComplexIds === lastComplexIds && hasLoadedRoomsRef.current) {
      return; // Skip if nothing changed
    }
    
    console.log('ManagerCinemaManagement: initialCinemasList changed:', initialCinemasList);
    console.log('ManagerCinemaManagement: initialCinemasList length:', initialCinemasList?.length || 0);
    
    const loadRoomsForCinemas = async () => {
      if (!initialCinemasList || initialCinemasList.length === 0) {
        setCinemas([]);
        setSelectedCinema(null);
        hasLoadedRoomsRef.current = true;
        lastInitialCinemasListRef.current = '';
        return;
      }
      
      // Load rooms for each cinema complex
      const { default: cinemaRoomService } = await import('../../services/cinemaRoomService');
      const cinemasWithRooms = await Promise.all(
        initialCinemasList.map(async (cinema) => {
          try {
            const roomsResult = await cinemaRoomService.getRoomsByComplexIdManager(cinema.complexId);
            if (roomsResult.success && roomsResult.data) {
              return {
                ...cinema,
                rooms: roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room))
              };
            }
            return { ...cinema, rooms: [] };
          } catch (error) {
            console.error(`Error loading rooms for cinema ${cinema.complexId}:`, error);
            return { ...cinema, rooms: [] };
          }
        })
      );
      
      setCinemas(cinemasWithRooms);
      if (cinemasWithRooms.length > 0) {
        console.log('ManagerCinemaManagement: Setting selectedCinema to:', cinemasWithRooms[0]);
        setSelectedCinema(cinemasWithRooms[0]);
      } else {
        console.log('ManagerCinemaManagement: No cinemas, setting selectedCinema to null');
        setSelectedCinema(null);
      }
      
      // Mark as loaded and save current state
      hasLoadedRoomsRef.current = true;
      lastInitialCinemasListRef.current = currentComplexIds;
    };
    
    loadRoomsForCinemas();
  }, [initialCinemasList]);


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

    setCheckingBookings(true);
    try {
      const { default: cinemaRoomService } = await import('../../services/cinemaRoomService');
      const result = await cinemaRoomService.checkRoomHasBookingsManager(room.roomId);
      setRoomHasBookings(result.success ? result.hasBookings : false);
    } catch (error) {
      console.error('Error checking bookings:', error);
      setRoomHasBookings(false);
    } finally {
      setCheckingBookings(false);
    }

    setShowRoomModal(true);
  };

  const {
    openShowtimes,
  } = useRoomShowtimes({ showShowtimeModal, movies, setLoadingMovies, setMovies, setSelectedCinema, setSelectedRoom, setEditingShowtime, setShowtimeForm, setShowtimeConflict, setShowShowtimeModal, setLoadingShowtimes, cinemas, setCinemas });

  const {
    handleSaveRoom,
    handleDeleteRoom,
    confirmDeleteRoom,
  } = useRoomActions({ roomFormData, showNotification, editingRoom, selectedCinema, savingRoom, setSavingRoom, roomHasBookings, cinemas, setCinemas, onCinemasChange, selectedRoom, setSelectedRoom, setShowRoomModal, setEditingRoom, setDeleteConfirm, deleteConfirm });
  const {
    showtimesByDate,
  } = useShowtimeConflicts({ movies, showShowtimeModal, selectedRoom, showtimeForm, setShowtimeConflict, editingShowtime });
  const confirmDelete = async () => {
    if (deleteConfirm?.type === 'room') {
      await confirmDeleteRoom();
    }
  };

  const {
    SEAT_TYPE_CYCLE,
    renderSeatLayout,
  } = useSeatEditor({ cinemas, setCinemas, setSelectedRoom, selectedCinema, selectedRoom, showNotification });
  // Removed console.logs to reduce noise - uncomment for debugging if needed
  // console.log('ManagerCinemaManagement: Rendering with cinemas:', cinemas);
  // console.log('ManagerCinemaManagement: cinemas.length:', cinemas?.length || 0);
  // console.log('ManagerCinemaManagement: selectedCinema:', selectedCinema);

  return (
    <div className="cinema-management">
      <div className="cinema-management__header" style={{ marginBottom: '32px' }}>
        <div>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>
            Quản lý rạp
          </h2>
        </div>
      </div>
      <CinemaRoomsPanel
        cinemas={cinemas}
        handleAddRoom={handleAddRoom}
        openShowtimes={openShowtimes}
        setSelectedRoom={setSelectedRoom}
        setSelectedCinema={setSelectedCinema}
        handleEditRoom={handleEditRoom}
        handleDeleteRoom={handleDeleteRoom}
      />

      {/* Seat Layout Modal */}
      <SeatLayoutPanel
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
        selectedCinema={selectedCinema}
        renderSeatLayout={renderSeatLayout}
      />

      {/* Showtime Modal - Redesigned */}
      <ShowtimeModal
        showShowtimeModal={showShowtimeModal}
        selectedRoom={selectedRoom}
        setShowShowtimeModal={setShowShowtimeModal}
        setSelectedRoom={setSelectedRoom}
        setShowtimeConflict={setShowtimeConflict}
        selectedCinema={selectedCinema}
        loadingShowtimes={loadingShowtimes}
        showtimesByDate={showtimesByDate}
        movies={movies}
        truncateTitle={truncateTitle}
      />

      {/* Notification Toast */}
      <NotificationToast
        notification={notification}
      />


      {/* Room Modal */}
      <RoomFormModal
        showRoomModal={showRoomModal}
        setShowRoomModal={setShowRoomModal}
        editingRoom={editingRoom}
        roomFormData={roomFormData}
        setRoomFormData={setRoomFormData}
        roomHasBookings={roomHasBookings}
        checkingBookings={checkingBookings}
        filterEmptyCellsForDimensions={filterEmptyCellsForDimensions}
        handleSaveRoom={handleSaveRoom}
        savingRoom={savingRoom}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDelete}
        title={deleteConfirm?.name}
        message={
          deleteConfirm?.type === 'room' 
            ? `Bạn có chắc chắn muốn xóa phòng chiếu "${deleteConfirm.name}"?`
            : deleteConfirm?.type === 'showtime'
            ? `Bạn có chắc chắn muốn xóa lịch chiếu "${deleteConfirm.name}"?`
            : ''
        }
        confirmText={deleteConfirm?.type === 'room' ? 'Xóa phòng chiếu' : 'Xóa lịch chiếu'}
        isDeleting={savingRoom}
      />
    </div>
  );
}

export default ManagerCinemaManagement;


