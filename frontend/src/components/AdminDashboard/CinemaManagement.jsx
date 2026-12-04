import { useState, useEffect } from 'react';
import { useEnums } from '../../hooks/useEnums';
import { enumService } from '../../services/enumService';
import cinemaComplexService from '../../services/cinemaComplexService';
import ConfirmDeleteModal from '../Common/ConfirmDeleteModal';
import CinemaNotification from './cinemas/CinemaNotification.jsx';
import CinemaList from './cinemas/CinemaList.jsx';
import CinemaSeatLayoutModal from './cinemas/CinemaSeatLayoutModal.jsx';
import CinemaFormModal from './cinemas/CinemaFormModal.jsx';
import CinemaRoomFormModal from './cinemas/CinemaRoomFormModal.jsx';
import useCinemaSeatEditor from './cinemas/useCinemaSeatEditor.jsx';
import useCinemaRoomActions from './cinemas/useCinemaRoomActions';
import useCinemaActions from './cinemas/useCinemaActions';

const PROVINCES = [
  'Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'An Giang', 'Bà Rịa - Vũng Tàu',
  'Bắc Giang', 'Bắc Kạn', 'Bạc Liêu', 'Bắc Ninh', 'Bến Tre', 'Bình Định', 'Bình Dương',
  'Bình Phước', 'Bình Thuận', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Đắk Nông', 'Điện Biên',
  'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Giang', 'Hà Nam', 'Hà Tĩnh', 'Hải Dương',
  'Hậu Giang', 'Hòa Bình', 'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum', 'Lai Châu',
  'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An', 'Nam Định', 'Nghệ An', 'Ninh Bình',
  'Ninh Thuận', 'Phú Thọ', 'Phú Yên', 'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh',
  'Quảng Trị', 'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình', 'Thái Nguyên', 'Thanh Hóa',
  'Thừa Thiên Huế', 'Tiền Giang', 'Trà Vinh', 'Tuyên Quang', 'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái'
];

// Cinema Management Component
function CinemaManagement({ onCinemasChange }) {
  const { enums } = useEnums();
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  
  // Map room types from backend (TYPE_2D) to display format (2D)
  const roomTypes = enums.roomTypes?.map(rt => enumService.mapRoomTypeToDisplay(rt)) || [];
  const [selectedCinema, setSelectedCinema] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showCinemaModal, setShowCinemaModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingCinema, setEditingCinema] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [cinemaFormData, setCinemaFormData] = useState({
    name: '',
    addressDescription: '',
    addressProvince: 'Hồ Chí Minh'
  });
  const [roomFormData, setRoomFormData] = useState({
    roomName: '',
    roomType: '2D',
    hasPanorama: false,
    rows: 10,
    cols: 12,
    emptyCells: [],
  });
  const [roomHasBookings, setRoomHasBookings] = useState(false);
  const [checkingBookings, setCheckingBookings] = useState(false);

  // Load cinema complexes from API
  useEffect(() => {
    const loadCinemaComplexes = async () => {
      setLoading(true);
      try {
        const result = await cinemaComplexService.getAllCinemaComplexesAdmin();
        if (result.success) {
          // Map backend data to frontend format
          let mappedCinemas = result.data.map(item => ({
            complexId: item.complexId,
            name: item.name,
            address: item.fullAddress || `${item.addressDescription}, ${item.addressProvince}`,
            rooms: [] // Rooms will be loaded separately
          }));
          
          // Load rooms for each cinema complex
          const { default: cinemaRoomService } = await import('../../services/cinemaRoomService');
          const roomsPromises = mappedCinemas.map(async (cinema) => {
            try {
              const roomsResult = await cinemaRoomService.getRoomsByComplexId(cinema.complexId);
              if (roomsResult.success && roomsResult.data) {
                return {
                  ...cinema,
                  rooms: roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room))
                };
              }
              return cinema;
            } catch (error) {
              console.error(`Error loading rooms for cinema ${cinema.complexId}:`, error);
              return cinema;
            }
          });
          
          mappedCinemas = await Promise.all(roomsPromises);
          
          setCinemas(mappedCinemas);
          if (onCinemasChange) {
            onCinemasChange(mappedCinemas);
          }
        } else {
          showNotification(result.error || 'Không thể tải danh sách cụm rạp', 'error');
        }
      } catch {
        showNotification('Có lỗi xảy ra khi tải danh sách cụm rạp', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadCinemaComplexes();
  }, [onCinemasChange]);

  useEffect(() => {
    if (onCinemasChange && cinemas.length > 0) {
      onCinemasChange(cinemas);
    }
  }, [cinemas, onCinemasChange]);

  // Notification component
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const {
    handleAddCinema,
    handleEditCinema,
    handleSaveCinema,
    handleDeleteCinema,
    confirmDeleteCinema,
  } = useCinemaActions({ setEditingCinema, setCinemaFormData, setShowCinemaModal, showNotification, cinemaFormData, setLoading, editingCinema, setCinemas, onCinemasChange, cinemas, setDeleteConfirm, deleteConfirm, selectedCinema, setSelectedCinema, setSelectedRoom });
  const {
    handleAddRoom,
    handleEditRoom,
    handleSaveRoom,
    handleDeleteRoom,
    confirmDeleteRoom,
  } = useCinemaRoomActions({ setEditingRoom, setRoomFormData, setSelectedCinema, setRoomHasBookings, setShowRoomModal, setCheckingBookings, roomFormData, showNotification, editingRoom, selectedCinema, loading, setLoading, roomHasBookings, cinemas, setCinemas, onCinemasChange, selectedRoom, setSelectedRoom, setDeleteConfirm, deleteConfirm });
  const confirmDelete = async () => {
    if (deleteConfirm?.type === 'cinema') {
      await confirmDeleteCinema();
    } else if (deleteConfirm?.type === 'room') {
      await confirmDeleteRoom();
    }
  };

  const SEAT_TYPE_CYCLE = ['NORMAL', 'VIP', 'COUPLE'];

  const {
    renderSeatLayout,
  } = useCinemaSeatEditor({ cinemas, setCinemas, setSelectedRoom, selectedCinema, selectedRoom, SEAT_TYPE_CYCLE, showNotification });
  // Show loading state
  if (loading && cinemas.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
        color: '#fff'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(232, 59, 65, 0.3)',
            borderTop: '4px solid #e83b41',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Notification Toast */}
      <CinemaNotification
        notification={notification}
      />
    <div className="cinema-management">
      <div className="cinema-management__header">
        <button className="btn btn--primary" onClick={handleAddCinema}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Thêm cụm rạp mới
        </button>
      </div>

      <CinemaList
        cinemas={cinemas}
        handleEditCinema={handleEditCinema}
        handleDeleteCinema={handleDeleteCinema}
        handleAddRoom={handleAddRoom}
        setSelectedRoom={setSelectedRoom}
        setSelectedCinema={setSelectedCinema}
        handleEditRoom={handleEditRoom}
        handleDeleteRoom={handleDeleteRoom}
      />

      {/* Seat Layout Modal */}
      <CinemaSeatLayoutModal
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
        selectedCinema={selectedCinema}
        renderSeatLayout={renderSeatLayout}
      />

      {/* Cinema Modal */}
      <CinemaFormModal
        showCinemaModal={showCinemaModal}
        setShowCinemaModal={setShowCinemaModal}
        editingCinema={editingCinema}
        cinemaFormData={cinemaFormData}
        setCinemaFormData={setCinemaFormData}
        PROVINCES={PROVINCES}
        handleSaveCinema={handleSaveCinema}
      />

      {/* Room Modal */}
      <CinemaRoomFormModal
        showRoomModal={showRoomModal}
        setShowRoomModal={setShowRoomModal}
        editingRoom={editingRoom}
        roomFormData={roomFormData}
        setRoomFormData={setRoomFormData}
        roomHasBookings={roomHasBookings}
        checkingBookings={checkingBookings}
        roomTypes={roomTypes}
        handleSaveRoom={handleSaveRoom}
        loading={loading}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDelete}
        title={deleteConfirm?.name}
        message={
          deleteConfirm?.type === 'cinema' 
            ? `Bạn có chắc chắn muốn xóa cụm rạp "${deleteConfirm.name}"? Tất cả phòng chiếu sẽ bị xóa.`
            : deleteConfirm?.type === 'room'
            ? `Bạn có chắc chắn muốn xóa phòng chiếu "${deleteConfirm.name}"?`
            : ''
        }
        confirmText={deleteConfirm?.type === 'cinema' ? 'Xóa cụm rạp' : 'Xóa phòng chiếu'}
        isDeleting={loading}
      />
    </div>
  </>
  );
}

export default CinemaManagement;


