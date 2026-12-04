import movieService from '../../../services/movieService';
import { cinemaRoomService } from '../../../services/cinemaRoomService';

export default function ShowtimeGrid({
  dateColumns,
  formatDateLabel,
  timeSlots,
  formatDateLocal,
  showtimesByDate,
  visibleRooms,
  movies,
  computeEndTime,
  selectedRooms,
  showtimes,
  hasOverlap,
  rooms,
  dragOverCell,
  dragConflict,
  setDragOverCell,
  setDragConflict,
  showNotification,
  setSelectedMovie,
  setQuickCreateData,
  setShowCreateModal,
  selectedMovie,
  getMovieColor,
  setSelectedShowtime,
  truncateMovieTitle,
}) {
  return (
    <>
      <div className="showtime-timeline-grid-container">
        <div className="showtime-timeline-grid showtime-timeline-grid-columns">
          {/* Date header row */}
          <div 
            className="showtime-timeline-date-header-row"
            style={{ '--date-columns': dateColumns.length }}
          >
            <div className="showtime-timeline-date-header-spacer"></div>
            {dateColumns.map((date, dateIndex) => (
              <div key={dateIndex} className="showtime-timeline-date-header-cell">
                <div className="showtime-timeline-date-column-day">{formatDateLabel(date)}</div>
              </div>
            ))}
          </div>

          {/* Time rows (horizontal) with date columns (vertical) */}
          {timeSlots.map((slot, slotIndex) => {
            const dateColumnsCount = dateColumns.length;
            return (
              <div 
                key={slotIndex} 
                className="showtime-timeline-time-row"
                style={{ '--date-columns': dateColumnsCount }}
              >
                {/* Time label */}
                <div className="showtime-timeline-time-label">
                  {slot.label}
                </div>

                {/* Date columns (cells for each day) - rendered directly in grid */}
                {dateColumns.map((date, dateIndex) => {
                  // Use local date format instead of UTC to avoid timezone issues
                  const dateStr = formatDateLocal(date);
                  const slotStartMinutes = slot.hour * 60 + slot.minute;
                  const slotEndMinutes = slotStartMinutes + 60;

                  // Get showtimes that fall within this time slot and date
                  // Filter by visible rooms and movie filter
                  const cellShowtimes = (showtimesByDate[dateStr] || []).filter(st => {
                    // Filter by visible rooms
                    if (!visibleRooms.has(st.roomId)) return false;
                    // Filter by movie if selected
                    // Filter by time slot
                    const stStartMinutes = st.startHour * 60 + st.startMinute;
                    return stStartMinutes >= slotStartMinutes && stStartMinutes < slotEndMinutes;
                  });

                  // Check for conflicts when dragging
                  const checkDragConflict = (movieId, date, time, roomId = null) => {
                    if (!movieId || !date || !time) return null;
                    const movie = movies.find(m => String(m.movieId) === String(movieId));
                    if (!movie) return null;

                    const endTime = computeEndTime(date, time, movieId);
                    if (!endTime) return null;

                    // Check conflicts for all rooms (not just visible), or specific room
                    const roomsToCheck = roomId ? [roomId] : (selectedRooms.length > 0 ? selectedRooms : Array.from(visibleRooms));
                    const allConflicts = [];

                    for (const checkRoomId of roomsToCheck) {
                      const roomShowtimes = showtimes.filter(st => st.roomId === checkRoomId);
                      const conflicts = hasOverlap(roomShowtimes, date, time, endTime, checkRoomId);
                      if (conflicts.length > 0) {
                        const room = rooms.find(r => r.roomId === checkRoomId);
                        allConflicts.push(...conflicts.map(c => ({ 
                          ...c, 
                          roomId: checkRoomId,
                          roomName: room?.roomName || `Phòng ${checkRoomId}`
                        })));
                      }
                    }

                    return allConflicts.length > 0 ? allConflicts : null;
                  };

                  return (
                    <div 
                      key={dateIndex} 
                      className={`showtime-timeline-date-cell ${
                        dragOverCell === `${dateIndex}-${slotIndex}` && dragConflict 
                          ? 'showtime-timeline-date-cell--drag-conflict' 
                          : dragOverCell === `${dateIndex}-${slotIndex}` 
                            ? 'showtime-timeline-date-cell--drag-over' 
                            : ''
                      }`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        const movieId = e.dataTransfer.getData('movieId');
                        const cellKey = `${dateIndex}-${slotIndex}`;
                        setDragOverCell(cellKey);

                        // Check for conflicts - CHỈ hiển thị conflict nếu TẤT CẢ phòng đều trùng
                        const conflicts = checkDragConflict(movieId, dateStr, slot.label);
                        if (conflicts && conflicts.length > 0) {
                          // Kiểm tra xem có phòng nào không conflict không
                          const roomsToCheck = selectedRooms.length > 0 ? selectedRooms : Array.from(visibleRooms);
                          const conflictRoomIds = new Set(conflicts.map(c => c.roomId));
                          const availableRoomIds = roomsToCheck.filter(roomId => !conflictRoomIds.has(roomId));

                          // CHỈ hiển thị conflict visual nếu TẤT CẢ các phòng đều trùng
                          if (availableRoomIds.length === 0) {
                            e.dataTransfer.dropEffect = 'none';
                            setDragConflict(conflicts);
                          } else {
                            // Còn phòng không trùng - cho phép drop
                            e.dataTransfer.dropEffect = 'copy';
                            setDragConflict(null);
                          }
                        } else {
                          e.dataTransfer.dropEffect = 'copy';
                          setDragConflict(null);
                        }
                      }}
                      onDragLeave={() => {
                        setDragOverCell(null);
                        setDragConflict(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const movieId = e.dataTransfer.getData('movieId');
                        const movieTitle = e.dataTransfer.getData('movieTitle');

                        setDragOverCell(null);
                        setDragConflict(null);

                        // Validate không được tạo lịch trong quá khứ
                        const dropDateTime = new Date(`${dateStr}T${slot.label}:00`);
                        const now = new Date();
                        if (dropDateTime <= now) {
                          showNotification('Không thể tạo lịch chiếu trong quá khứ. Vui lòng chọn ngày và giờ trong tương lai.', 'error');
                          return;
                        }

                        if (movieId) {
                          const movie = movies.find(m => String(m.movieId) === movieId);
                          if (movie) {
                            // Check for conflicts before allowing drop - check tất cả phòng tương thích
                            const endTime = computeEndTime(dateStr, slot.label, movieId);
                            if (endTime) {
                              // Lấy tất cả phòng tương thích với format của phim
                              const extracted = movieService.extractFormatsAndLanguages(movie);
                              const movieFormats = extracted.formats || [];
                              const displayFormats = movieFormats.map(f => {
                                if (['2D', '3D', 'DELUXE'].includes(f)) return f;
                                return movieService.mapRoomTypeFromBackend(f);
                              });

                              // Filter rooms tương thích với format của phim
                              const compatibleRooms = rooms.filter(room => {
                                const roomFormat = cinemaRoomService.mapRoomTypeFromBackend(room.roomType);
                                return displayFormats.includes(roomFormat);
                              });

                              // Kiểm tra conflict cho TẤT CẢ các phòng tương thích
                              const conflictRooms = [];
                              const availableRooms = [];

                              for (const room of compatibleRooms) {
                                const roomShowtimes = showtimes.filter(st => st.roomId === room.roomId);
                                const conflicts = hasOverlap(roomShowtimes, dateStr, slot.label, endTime, room.roomId);

                                if (conflicts.length > 0) {
                                  conflictRooms.push({
                                    roomId: room.roomId,
                                    roomName: room.roomName,
                                    conflict: conflicts[0]
                                  });
                                } else {
                                  availableRooms.push({
                                    roomId: room.roomId,
                                    roomName: room.roomName
                                  });
                                }
                              }

                              // CHỈ báo trùng nếu TẤT CẢ các phòng tương thích đều trùng
                              if (compatibleRooms.length > 0 && conflictRooms.length === compatibleRooms.length && availableRooms.length === 0) {
                                // Tất cả phòng tương thích đều trùng - báo lỗi và KHÔNG mở modal
                                const conflictInfo = conflictRooms[0].conflict;
                                const roomNames = conflictRooms.map(r => r.roomName).join(', ');
                                showNotification(
                                  `⚠️ Không thể tạo lịch: Tất cả các phòng (${roomNames}) đều trùng với "${conflictInfo.movieTitle}" (${conflictInfo.startTime} - ${conflictInfo.endTime})`,
                                  'error'
                                );
                                return; // Không mở modal
                              } else if (availableRooms.length > 0) {
                                // Có ít nhất 1 phòng không trùng - cho phép drop và mở modal
                                setSelectedMovie(movie);
                                setQuickCreateData({
                                  movieId: Number(movieId),
                                  movieTitle: movieTitle,
                                  date: dateStr,
                                  time: slot.label,
                                  roomId: null,
                                  conflictRooms: conflictRooms.map(r => r.roomId), // Lưu danh sách phòng có conflict
                                  availableRooms: availableRooms.map(r => r.roomId) // Lưu danh sách phòng không conflict
                                });
                                setShowCreateModal(true);
                              } else if (compatibleRooms.length === 0) {
                                // Không có phòng tương thích với format của phim
                                showNotification('Không có phòng tương thích với format của phim này.', 'error');
                                return;
                              }
                            } else {
                              // Không tính được endTime - vẫn cho phép mở modal để user nhập thông tin
                              setSelectedMovie(movie);
                              setQuickCreateData({
                                movieId: Number(movieId),
                                movieTitle: movieTitle,
                                date: dateStr,
                                time: slot.label,
                                roomId: null
                              });
                              setShowCreateModal(true);
                            }
                          }
                        }
                      }}
                      onClick={(e) => {
                        // Only trigger if clicking on empty cell (not on existing showtime)
                        if (e.target === e.currentTarget || e.target.classList.contains('showtime-timeline-date-cell')) {
                          if (selectedMovie && cellShowtimes.length === 0) {
                            // Validate không được tạo lịch trong quá khứ
                            const clickDateTime = new Date(`${dateStr}T${slot.label}:00`);
                            const now = new Date();
                            if (clickDateTime <= now) {
                              showNotification('Không thể tạo lịch chiếu trong quá khứ. Vui lòng chọn ngày và giờ trong tương lai.', 'error');
                              return;
                            }

                            // Check for conflicts before opening modal
                            const endTime = computeEndTime(dateStr, slot.label, selectedMovie.movieId);
                            if (endTime) {
                              // Lấy tất cả phòng tương thích với format của phim
                              const extracted = movieService.extractFormatsAndLanguages(selectedMovie);
                              const movieFormats = extracted.formats || [];
                              const displayFormats = movieFormats.map(f => {
                                if (['2D', '3D', 'DELUXE'].includes(f)) return f;
                                return movieService.mapRoomTypeFromBackend(f);
                              });

                              // Filter rooms tương thích với format của phim
                              const compatibleRooms = rooms.filter(room => {
                                const roomFormat = cinemaRoomService.mapRoomTypeFromBackend(room.roomType);
                                return displayFormats.includes(roomFormat);
                              });

                              // Kiểm tra conflict cho TẤT CẢ các phòng tương thích
                              const conflictRooms = [];
                              const availableRooms = [];

                              for (const room of compatibleRooms) {
                                const roomShowtimes = showtimes.filter(st => st.roomId === room.roomId);
                                const conflicts = hasOverlap(roomShowtimes, dateStr, slot.label, endTime, room.roomId);

                                if (conflicts.length > 0) {
                                  conflictRooms.push({
                                    roomId: room.roomId,
                                    roomName: room.roomName,
                                    conflict: conflicts[0]
                                  });
                                } else {
                                  availableRooms.push({
                                    roomId: room.roomId,
                                    roomName: room.roomName
                                  });
                                }
                              }

                              // CHỈ báo trùng nếu TẤT CẢ các phòng tương thích đều trùng
                              // Kiểm tra xem có phòng nào không trùng không
                              if (compatibleRooms.length === 0) {
                                // Không có phòng tương thích với format của phim
                                showNotification('Không có phòng tương thích với format của phim này.', 'error');
                                return; // Không mở modal
                              } else if (conflictRooms.length === compatibleRooms.length && availableRooms.length === 0) {
                                // Tất cả phòng tương thích đều trùng - báo lỗi và KHÔNG mở modal
                                const conflictInfo = conflictRooms[0].conflict;
                                const roomNames = conflictRooms.map(r => r.roomName).join(', ');
                                showNotification(
                                  `⚠️ Không thể tạo lịch: Tất cả các phòng (${roomNames}) đều trùng với "${conflictInfo.movieTitle}" (${conflictInfo.startTime} - ${conflictInfo.endTime})`,
                                  'error'
                                );
                                return; // Không mở modal
                              } else if (availableRooms.length > 0) {
                                // Có ít nhất 1 phòng không trùng - cho phép mở modal
                                // Lưu thông tin các phòng có conflict để highlight trong modal
                                setQuickCreateData({
                                  movieId: selectedMovie.movieId,
                                  movieTitle: selectedMovie.title,
                                  date: dateStr,
                                  time: slot.label,
                                  roomId: null,
                                  conflictRooms: conflictRooms.map(r => r.roomId), // Lưu danh sách phòng có conflict
                                  availableRooms: availableRooms.map(r => r.roomId) // Lưu danh sách phòng không conflict
                                });
                                setShowCreateModal(true);
                              }
                            }
                          }
                        }
                      }}
                      style={{ cursor: selectedMovie ? 'pointer' : 'default' }}
                      title={selectedMovie ? `Click để tạo lịch cho "${selectedMovie.title}" vào ${slot.label} ngày ${formatDateLabel(date)}` : ''}
                    >
                      {cellShowtimes.map(showtime => (
                        <div
                          key={showtime.showtimeId}
                          className="showtime-timeline-block-small"
                          style={{
                            backgroundColor: getMovieColor(showtime.movieId)
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedShowtime(showtime);
                          }}
                          title={`${showtime.movieTitle} - ${showtime.roomName} - ${showtime.startTime}-${showtime.endTime}`}
                        >
                          <div className="showtime-timeline-block-small-title">
                            {truncateMovieTitle(showtime.movieTitle, 15)}
                          </div>
                          <div className="showtime-timeline-block-small-time">{showtime.startTime} - {showtime.endTime}</div>
                          <div className="showtime-timeline-block-small-room">{showtime.roomName}</div>
                        </div>
                      ))}
                      {cellShowtimes.length === 0 && selectedMovie && (
                        <div className="showtime-timeline-empty-cell-hint">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19"/>
                            <line x1="5" y1="12" x2="19" y2="12"/>
                          </svg>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
