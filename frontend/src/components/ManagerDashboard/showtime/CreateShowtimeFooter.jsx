import { cinemaRoomService } from '../../../services/cinemaRoomService';
import movieService from '../../../services/movieService';
import showtimeService from '../../../services/showtimeService';

export default function CreateShowtimeFooter({
  creating,
  setShowCreateModal,
  setQuickCreateData,
  setMovieSearchInput,
  setShowMovieSuggestions,
  setCreateForm,
  createForm,
  showNotification,
  movies,
  rooms,
  quickCreateData,
  computeEndTime,
  showtimes,
  hasOverlap,
  setCreating,
  loadShowtimes,
  setSelectedMovie,
}) {
  return (
    <>
      <div className="showtime-timeline-create-modal-footer">
        <button onClick={() => {
          if (creating) return;
          setShowCreateModal(false);
          setQuickCreateData(null);
          setMovieSearchInput('');
          setShowMovieSuggestions(false);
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
        }} disabled={creating}>
          Hủy
        </button>
        <button
          className="showtime-timeline-create-submit-btn"
          onClick={async () => {
            // Validate form
            if (!createForm.movieId || !createForm.roomId || !createForm.startDate || !createForm.startTime || !createForm.language) {
              showNotification('Vui lòng điền đầy đủ thông tin', 'error');
              return;
            }

            const selectedMovie = movies.find(m => m.movieId === Number(createForm.movieId));
            if (!selectedMovie) {
              showNotification('Phim không hợp lệ', 'error');
              return;
            }

            // Get format from selected room
            const selectedRoom = rooms.find(r => r.roomId === createForm.roomId);
            if (!selectedRoom) {
              showNotification('Phòng không hợp lệ', 'error');
              return;
            }
            const roomFormat = cinemaRoomService.mapRoomTypeFromBackend(selectedRoom.roomType);

            // Validate format and language match movie
            const extracted = movieService.extractFormatsAndLanguages(selectedMovie);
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

            if (!displayFormats.includes(roomFormat)) {
              showNotification('Định dạng phòng không khớp với phim đã chọn', 'error');
              return;
            }

            if (!displayLanguages.includes(createForm.language)) {
              showNotification('Ngôn ngữ không khớp với phim đã chọn', 'error');
              return;
            }

            // Validate không được tạo lịch trong quá khứ
            const startDateTime = new Date(`${createForm.startDate}T${createForm.startTime}:00`);
            const now = new Date();
            if (startDateTime <= now) {
              showNotification('Không thể tạo lịch chiếu trong quá khứ. Vui lòng chọn ngày và giờ trong tương lai.', 'error');
              return;
            }

            // Kiểm tra xem phòng đã chọn có trong danh sách conflict không (nếu có quickCreateData)
            if (quickCreateData?.conflictRooms?.includes(createForm.roomId)) {
              showNotification(
                `⚠️ Không thể tạo lịch: Phòng "${selectedRoom.roomName}" đã có lịch trùng. Vui lòng chọn phòng khác.`,
                'error'
              );
              return;
            }

            // Check for conflicts before creating
            const endTime = computeEndTime(createForm.startDate, createForm.startTime, createForm.movieId);
            if (endTime) {
              const roomShowtimes = showtimes.filter(st => st.roomId === createForm.roomId);
              const conflicts = hasOverlap(roomShowtimes, createForm.startDate, createForm.startTime, endTime, createForm.roomId);
              if (conflicts.length > 0) {
                const conflictInfo = conflicts[0];
                showNotification(
                  `⚠️ Không thể tạo lịch: Trùng với "${conflictInfo.movieTitle}" (${conflictInfo.startTime} - ${conflictInfo.endTime})`,
                  'error'
                );
                return;
              }
            }

            setCreating(true);
            try {
              const startDateTimeStr = `${createForm.startDate}T${createForm.startTime}:00`;
              const endTimeObj = new Date(`${createForm.startDate}T${createForm.startTime}:00`);
              endTimeObj.setMinutes(endTimeObj.getMinutes() + selectedMovie.duration + 15);
              // Format as local datetime string (YYYY-MM-DDTHH:mm:ss)
              const year = endTimeObj.getFullYear();
              const month = String(endTimeObj.getMonth() + 1).padStart(2, '0');
              const day = String(endTimeObj.getDate()).padStart(2, '0');
              const hours = String(endTimeObj.getHours()).padStart(2, '0');
              const minutes = String(endTimeObj.getMinutes()).padStart(2, '0');
              const seconds = String(endTimeObj.getSeconds()).padStart(2, '0');
              const endDateTime = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;

              const result = await showtimeService.createShowtime({
                cinemaRoomId: createForm.roomId,
                      movieId: Number(createForm.movieId),
                      language: createForm.language,
                roomType: roomFormat,
                      startTime: startDateTimeStr,
                      endTime: endDateTime
                    });

                  if (result.success) {
              // Reload showtimes using the same function
              await loadShowtimes();

                showNotification('Đã tạo lịch chiếu thành công', 'success');
                setShowCreateModal(false);
                setQuickCreateData(null);
                setSelectedMovie(null);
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
              } else {
                showNotification(result.error || 'Không thể tạo lịch chiếu. Có thể do trùng lịch hoặc lỗi hệ thống.', 'error');
              }
            } catch {
              showNotification('Có lỗi xảy ra khi tạo lịch chiếu', 'error');
            } finally {
              setCreating(false);
            }
          }}
          disabled={creating || !createForm.movieId || !createForm.roomId || !createForm.startDate || !createForm.startTime || !createForm.language}
        >
          {creating ? 'Đang tạo...' : 'Tạo lịch'}
        </button>
      </div>
    </>
  );
}
