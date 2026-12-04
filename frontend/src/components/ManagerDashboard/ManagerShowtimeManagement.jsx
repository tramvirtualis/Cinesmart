import React, { useState, useEffect, useMemo } from 'react';
import showtimeService from '../../services/showtimeService';
import movieService from '../../services/movieService';
import { cinemaRoomService } from '../../services/cinemaRoomService';
import ConfirmDeleteModal from '../Common/ConfirmDeleteModal';
import '../../styles/components/showtime-timeline.css';
import ShowtimeNotification from './showtime/ShowtimeNotification.jsx';
import ShowtimeSidebar from './showtime/ShowtimeSidebar.jsx';
import ShowtimeTopbar from './showtime/ShowtimeTopbar.jsx';
import ShowtimeGrid from './showtime/ShowtimeGrid.jsx';
import ShowtimeDetailPanel from './showtime/ShowtimeDetailPanel.jsx';
import CreateShowtimeErrorToast from './showtime/CreateShowtimeErrorToast.jsx';
import CreateShowtimeForm from './showtime/CreateShowtimeForm.jsx';
import CreateShowtimeFooter from './showtime/CreateShowtimeFooter.jsx';
import { formatDateLocal, getMondayOfWeek } from './showtime/showtimeUtils';
import useShowtimeExport from './showtime/useShowtimeExport';
import useShowtimeData from './showtime/useShowtimeData';

// Helper function to get Monday of the week for a given date
const truncateMovieTitle = (title, maxLength = 15) => {
  if (!title) return '';
  const trimmed = title.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength).trim()}...`;
};

export default function ManagerShowtimeManagement({ complexId }) {
  const [rooms, setRooms] = useState([]);
  const [selectedRooms, setSelectedRooms] = useState([]); // Rooms to load showtimes for
  const [visibleRooms, setVisibleRooms] = useState(new Set()); // Rooms to display in grid
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [, setLoadingShowtimes] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [notification, setNotification] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null); // Phim đang được chọn để tạo lịch
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [quickCreateData, setQuickCreateData] = useState(null); // Data cho quick create từ click vào ô
  const [dragOverCell, setDragOverCell] = useState(null); // Track cell đang drag over
  const [dragConflict, setDragConflict] = useState(null); // Track conflict khi drag
  const [minuteInput, setMinuteInput] = useState('00');
  // Always start from Monday of the current week
  const [currentDate, setCurrentDate] = useState(() => getMondayOfWeek(new Date()));
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [, setMovieSearchInput] = useState('');
  const [, setShowMovieSuggestions] = useState(false);
  
  const [createForm, setCreateForm] = useState({
    movieId: '',
    roomId: null, // Chỉ chọn 1 phòng
    startDate: '',
    startTime: '', // Time picker thay vì timeSlots
    language: '',
    format: '',
    minTime: null,
    maxTime: null
  });
  
  // Available options based on selected movie
  const [availableLanguages, setAvailableLanguages] = useState([]);
  const [, setAvailableFormats] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);

  useEffect(() => {
    if (createForm.startTime) {
      const minute = createForm.startTime.split(':')[1] || '00';
      setMinuteInput(minute);
    } else {
      setMinuteInput('00');
    }
  }, [createForm.startTime]);

  const showNotification = React.useCallback((message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  }, []);

  const {
    loadShowtimes,
  } = useShowtimeData({ complexId, setLoading, setRooms, setSelectedRooms, setVisibleRooms, showNotification, setMovies, selectedRooms, setShowtimes, setLoadingShowtimes, currentDate, rooms });
  // Helper function to compute end time
  const computeEndTime = (date, startTime, movieId) => {
    const movie = movies.find(m => m.movieId === Number(movieId));
    const duration = movie ? movie.duration : 0;
    if (!duration || !startTime) return '';
    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(start.getTime() + duration * 60000 + 15 * 60000); // +15 phút buffer
    return end.toTimeString().slice(0, 5);
  };

  // Helper function to check overlap
  const hasOverlap = (list, date, startTime, endTime, roomId = null) => {
    if (!startTime || !endTime) return [];
    const s = new Date(`${date}T${startTime}:00`).getTime();
    const e = new Date(`${date}T${endTime}:00`).getTime();
    const conflicts = (list || []).filter(st => {
      if (st.date !== date) return false;
      // Nếu có roomId, chỉ kiểm tra conflict trong cùng phòng
      if (roomId && st.roomId !== roomId) return false;
      if (!st.startTime || !st.endTime) return false;
      const ss = new Date(`${st.date}T${st.startTime}:00`).getTime();
      const ee = new Date(`${st.date}T${st.endTime}:00`).getTime();
      return Math.max(s, ss) < Math.min(e, ee);
    });
    return conflicts;
  };

  const updateMinuteValue = (value) => {
    let numeric = parseInt(value, 10);
    if (Number.isNaN(numeric)) numeric = 0;
    numeric = Math.max(0, Math.min(59, numeric));
    const formattedMinute = String(numeric).padStart(2, '0');
    const hourPart = (createForm.minTime || createForm.startTime || '00:00').split(':')[0];
    
    // Validate không được tạo lịch trong quá khứ
    if (hourPart && createForm.startDate) {
      const selectedDateTime = new Date(`${createForm.startDate}T${hourPart}:${formattedMinute}:00`);
      const now = new Date();
      if (selectedDateTime <= now) {
        showNotification('Không thể chọn thời gian trong quá khứ. Vui lòng chọn thời gian sau thời điểm hiện tại.', 'error');
        // Set về phút hiện tại + 1 nếu cùng giờ, hoặc giữ nguyên nếu khác giờ
        if (selectedDateTime.toDateString() === now.toDateString() && 
            parseInt(hourPart) === now.getHours()) {
          const currentMinute = now.getMinutes();
          const nextMinute = currentMinute + 1;
          if (nextMinute <= 59) {
            const safeMinute = String(nextMinute).padStart(2, '0');
            setMinuteInput(safeMinute);
            setCreateForm(prev => ({ ...prev, startTime: `${hourPart}:${safeMinute}` }));
            return;
          }
        }
        return;
      }
    }
    
    setMinuteInput(formattedMinute);
    if (hourPart) {
      setCreateForm(prev => ({ ...prev, startTime: `${hourPart}:${formattedMinute}` }));
    }
  };

  // Generate time slots (8:00 to 23:00)
  const timeSlots = useMemo(() => {
    const slots = [];
    // 8:00 to 23:00
    for (let hour = 8; hour <= 23; hour++) {
      slots.push({ hour, minute: 0, label: `${String(hour).padStart(2, '0')}:00` });
    }
    return slots;
  }, []);


  // Get movie color
  const getMovieColor = (movieId) => {
    const colors = [
      '#4285f4', '#ea4335', '#fbbc04', '#34a853', '#ff6d00',
      '#9c27b0', '#00bcd4', '#ff9800', '#4caf50', '#e91e63',
      '#3f51b5', '#009688', '#ff5722', '#795548', '#607d8b'
    ];
    return colors[movieId % colors.length];
  };

  const navigateDate = (weeks) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (weeks * 7));
    // Ensure it's still Monday
    setCurrentDate(getMondayOfWeek(newDate));
  };

  const formatDateLabel = (date) => {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const dayName = days[date.getDay()];
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${dayName}, ${day}/${month}`;
  };

  // Format date to YYYY-MM-DD in local timezone (not UTC)
  // Generate date range for columns (always Monday to Sunday, 7 days)
  const dateColumns = useMemo(() => {
    const dates = [];
    // Ensure currentDate is Monday
    const monday = getMondayOfWeek(currentDate);
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [currentDate]);

  // Auto-fill form when quickCreateData changes
  useEffect(() => {
    if (quickCreateData && showCreateModal) {
      const movie = movies.find(m => m.movieId === quickCreateData.movieId);
      if (movie) {
        const extracted = movieService.extractFormatsAndLanguages(movie);
        const movieFormats = extracted.formats || [];
        const movieLanguages = extracted.languages || [];
        
        const displayFormats = movieFormats.map(f => {
          if (['2D', '3D', 'DELUXE'].includes(f)) return f;
          return movieService.mapRoomTypeFromBackend(f);
        });
        const displayLanguages = movieLanguages.map(l => {
          if (['Phụ đề', 'Lồng tiếng', 'Tiếng Việt', 'Thuyết minh'].includes(l)) return l;
          return showtimeService.mapLanguageFromBackend(l);
        });
        
        setAvailableFormats(displayFormats);
        setAvailableLanguages(displayLanguages);
        
        // Filter rooms based on movie formats
        let compatibleRooms = rooms.filter(room => {
          const roomFormat = cinemaRoomService.mapRoomTypeFromBackend(room.roomType);
          return displayFormats.includes(roomFormat);
        });
        
        // Nếu có quickCreateData với availableRooms, chỉ hiển thị các phòng không conflict
        if (quickCreateData.availableRooms && quickCreateData.availableRooms.length > 0) {
          compatibleRooms = compatibleRooms.filter(room => 
            quickCreateData.availableRooms.includes(room.roomId)
          );
        }
        
        setAvailableRooms(compatibleRooms);
        
        // Tính toán min và max time dựa trên slot đã chọn
        const slotHour = parseInt(quickCreateData.time.split(':')[0]);
        const minTime = `${String(slotHour).padStart(2, '0')}:00`;
        const maxTime = `${String(slotHour).padStart(2, '0')}:59`;
        
        setCreateForm({
          movieId: String(quickCreateData.movieId),
          roomId: quickCreateData.roomId || null,
          startDate: quickCreateData.date,
          startTime: quickCreateData.time, // Set default time
          language: displayLanguages[0] || '',
          format: displayFormats[0] || '',
          minTime: minTime, // Giới hạn tối thiểu
          maxTime: maxTime  // Giới hạn tối đa
        });
      }
    }
  }, [quickCreateData, showCreateModal, movies, rooms]);

  // Group showtimes by date
  const showtimesByDate = useMemo(() => {
    const grouped = {};
    dateColumns.forEach(date => {
      // Use local date format instead of UTC to avoid timezone issues
      const dateStr = formatDateLocal(date);
      grouped[dateStr] = showtimes.filter(st => st.date === dateStr);
    });
    return grouped;
  }, [showtimes, dateColumns]);

  const limitedHour = (createForm.minTime || createForm.startTime || '').split(':')[0] || '';

  const {
    handleExportToExcel,
  } = useShowtimeExport({ dateColumns, showtimes, showNotification });

  if (loading) {
    return (
      <div className="showtime-timeline-loading">
        <div className="showtime-timeline-spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }
  // Display all rooms, but show which ones are visible
  const displayedRooms = rooms;

  return (
    <div className="showtime-timeline-container">
      {/* Notification - Hiển thị bên ngoài modal (khi không có modal) */}
      <ShowtimeNotification
        notification={notification}
        showCreateModal={showCreateModal}
      />

      {/* Sidebar */}
      <ShowtimeSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        movies={movies}
        selectedMovie={selectedMovie}
        setSelectedMovie={setSelectedMovie}
        displayedRooms={displayedRooms}
        showtimes={showtimes}
        visibleRooms={visibleRooms}
        setVisibleRooms={setVisibleRooms}
      />

      {/* Main Content */}
      <div className="showtime-timeline-main">
        {/* Top Bar */}
        <ShowtimeTopbar
          navigateDate={navigateDate}
          formatDateLabel={formatDateLabel}
          dateColumns={dateColumns}
          handleExportToExcel={handleExportToExcel}
          showtimes={showtimes}
        />

        {/* Grid */}
        <ShowtimeGrid
          dateColumns={dateColumns}
          formatDateLabel={formatDateLabel}
          timeSlots={timeSlots}
          formatDateLocal={formatDateLocal}
          showtimesByDate={showtimesByDate}
          visibleRooms={visibleRooms}
          movies={movies}
          computeEndTime={computeEndTime}
          selectedRooms={selectedRooms}
          showtimes={showtimes}
          hasOverlap={hasOverlap}
          rooms={rooms}
          dragOverCell={dragOverCell}
          dragConflict={dragConflict}
          setDragOverCell={setDragOverCell}
          setDragConflict={setDragConflict}
          showNotification={showNotification}
          setSelectedMovie={setSelectedMovie}
          setQuickCreateData={setQuickCreateData}
          setShowCreateModal={setShowCreateModal}
          selectedMovie={selectedMovie}
          getMovieColor={getMovieColor}
          setSelectedShowtime={setSelectedShowtime}
          truncateMovieTitle={truncateMovieTitle}
        />
      </div>

      {/* Showtime Detail Modal */}
      <ShowtimeDetailPanel
        selectedShowtime={selectedShowtime}
        setSelectedShowtime={setSelectedShowtime}
        handleDeleteShowtime={handleDeleteShowtime}
      />

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <ConfirmDeleteModal
          isOpen={!!deleteConfirm}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={confirmDelete}
          itemName={deleteConfirm.name}
          itemType="lịch chiếu"
        />
      )}

      {/* Create Modal - Keep existing create modal */}
      {showCreateModal && (
        <div className="showtime-timeline-create-modal" onClick={() => !creating && (setShowCreateModal(false), setQuickCreateData(null), setMovieSearchInput(''), setShowMovieSuggestions(false))}>
          <div className="showtime-timeline-create-modal-content" onClick={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
            {/* Notification bên trong modal - chỉ hiển thị lỗi, không hiển thị thành công */}
            <CreateShowtimeErrorToast
              notification={notification}
            />
            <div className="showtime-timeline-create-modal-header">
              <h3>Tạo lịch chiếu</h3>
              {!creating && (
                <button onClick={() => {
                  setShowCreateModal(false);
                  setQuickCreateData(null);
                  setCreateForm({
                    movieId: '',
                    roomId: null,
                    startDate: '',
                    startTime: '',
                    language: '',
                    format: '',
                    minTime: null,
                    maxTime: null
                  });
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
            </div>

            <CreateShowtimeForm
              quickCreateData={quickCreateData}
              createForm={createForm}
              availableRooms={availableRooms}
              rooms={rooms}
              setCreateForm={setCreateForm}
              creating={creating}
              limitedHour={limitedHour}
              minuteInput={minuteInput}
              updateMinuteValue={updateMinuteValue}
              showNotification={showNotification}
              availableLanguages={availableLanguages}
              movies={movies}
            />

            <CreateShowtimeFooter
              creating={creating}
              setShowCreateModal={setShowCreateModal}
              setQuickCreateData={setQuickCreateData}
              setMovieSearchInput={setMovieSearchInput}
              setShowMovieSuggestions={setShowMovieSuggestions}
              setCreateForm={setCreateForm}
              createForm={createForm}
              showNotification={showNotification}
              movies={movies}
              rooms={rooms}
              quickCreateData={quickCreateData}
              computeEndTime={computeEndTime}
              showtimes={showtimes}
              hasOverlap={hasOverlap}
              setCreating={setCreating}
              loadShowtimes={loadShowtimes}
              setSelectedMovie={setSelectedMovie}
            />
          </div>
        </div>
      )}
    </div>
  );

  function handleDeleteShowtime(showtimeId) {
    const showtime = showtimes.find(st => st.showtimeId === showtimeId);
    setDeleteConfirm({
      type: 'showtime',
      id: showtimeId,
      name: showtime ? `${showtime.movieTitle} - ${showtime.date} ${showtime.startTime}` : 'lịch chiếu này'
    });
  }

  async function confirmDelete() {
    if (!deleteConfirm || deleteConfirm.type !== 'showtime') return;
    
    try {
      const result = await showtimeService.deleteShowtime(deleteConfirm.id);
      if (result.success) {
        setShowtimes(showtimes.filter(st => st.showtimeId !== deleteConfirm.id));
        setDeleteConfirm(null); // Đóng modal sau khi xóa thành công
        showNotification('Xóa lịch chiếu thành công', 'success');
      } else {
        setDeleteConfirm(null); // Đóng modal khi xóa thất bại
        showNotification(result.error || 'Xóa lịch chiếu thất bại', 'error');
      }
    } catch (error) {
      setDeleteConfirm(null); // Đóng modal khi có lỗi
      showNotification(error.message || 'Có lỗi xảy ra khi xóa lịch chiếu', 'error');
    }
  }
}
