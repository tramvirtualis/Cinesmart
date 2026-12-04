import { formatDateLocal, getMondayOfWeek } from './showtimeUtils';
import React, { useEffect } from 'react';
import showtimeService from '../../../services/showtimeService';
import { cinemaRoomService } from '../../../services/cinemaRoomService';
import { cinemaComplexService } from '../../../services/cinemaComplexService';

export default function useShowtimeData({ complexId, setLoading, setRooms, setSelectedRooms, setVisibleRooms, showNotification, setMovies, selectedRooms, setShowtimes, setLoadingShowtimes, currentDate, rooms }) {
  // Load rooms
  useEffect(() => {
    const loadRooms = async () => {
      if (!complexId) {
        return;
      }
      try {
        setLoading(true);
        const result = await cinemaRoomService.getRoomsByComplexIdManager(complexId);
        if (result.success && result.data) {
          setRooms(result.data);
          if (result.data.length > 0) {
            const roomIds = result.data.map(r => r.roomId);
            setSelectedRooms(roomIds); // Load showtimes for all rooms
            setVisibleRooms(new Set(roomIds)); // Display all rooms by default
          }
        } else {
          showNotification(result.error || 'Không thể tải danh sách phòng', 'error');
        }
      } catch {
        showNotification('Không thể tải danh sách phòng', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadRooms();
  }, [complexId]);

  // Load movies - chỉ lấy phim trong danh sách phim của rạp này
  useEffect(() => {
    const loadMovies = async () => {
      if (!complexId) {
        return;
      }
      try {
        const result = await cinemaComplexService.getComplexMoviesManager(complexId);
        if (result.success && result.data) {
          setMovies(result.data);
        } else {
          showNotification(result.error || 'Không thể tải danh sách phim', 'error');
          setMovies([]); // Set empty array if no movies
        }
      } catch {
        showNotification('Không thể tải danh sách phim', 'error');
        setMovies([]); // Set empty array on error
      }
    };
    loadMovies();
  }, [complexId]);

  // Function to load showtimes - can be called from useEffect or after creating showtime
  const loadShowtimes = React.useCallback(async () => {
      if (selectedRooms.length === 0) {
        setShowtimes([]);
        return;
      }
      try {
        setLoadingShowtimes(true);
        const allShowtimes = [];

        // Calculate date range (always Monday to Sunday, 7 days)
        const monday = getMondayOfWeek(currentDate);
        const startDate = new Date(monday);
        const endDate = new Date(monday);
        endDate.setDate(endDate.getDate() + 6); // Sunday (6 days after Monday)

        for (const roomId of selectedRooms) {
          const result = await showtimeService.getShowtimesByRoomId(roomId);
          if (result.success && result.data) {
            const mappedShowtimes = result.data.map(st => {
              const startDateTime = new Date(st.startTime);
              const endDateTime = new Date(st.endTime);
              // Use local date format instead of UTC to avoid timezone issues
              const date = formatDateLocal(startDateTime);
              // Create date objects at midnight for accurate comparison
              const showtimeDate = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate());
              const startDateMidnight = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
              const endDateMidnight = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

              // Include showtimes within date range (compare dates only, ignore time)
              if (showtimeDate < startDateMidnight || showtimeDate > endDateMidnight) {
                return null;
              }

              const startTime = startDateTime.toTimeString().slice(0, 5);
              const endTime = endDateTime.toTimeString().slice(0, 5);
              const movieId = st.movieVersion?.movie?.movieId || st.movieId;
              const language = showtimeService.mapLanguageFromBackend(st.language || st.movieVersion?.language);
              const format = showtimeService.mapRoomTypeFromBackend(st.roomType || st.movieVersion?.roomType || st.format);

              // Lấy roomName từ cinemaRoom hoặc từ rooms state
              const finalRoomId = st.cinemaRoom?.roomId || roomId;
              let finalRoomName = st.cinemaRoom?.roomName;
              if (!finalRoomName) {
                // Nếu không có từ cinemaRoom, tìm trong rooms state
                const room = rooms.find(r => r.roomId === finalRoomId);
                finalRoomName = room?.roomName || `Phòng ${finalRoomId}`;
              }

              return {
                showtimeId: st.showtimeId,
                roomId: finalRoomId,
                roomName: finalRoomName,
                movieId: movieId,
                movieTitle: st.movieVersion?.movie?.title || st.movieTitle,
                date: date,
                startTime: startTime,
                endTime: endTime,
                startDateTime: st.startTime,
                endDateTime: st.endTime,
                startHour: parseInt(startTime.split(':')[0]),
                startMinute: parseInt(startTime.split(':')[1]),
                endHour: parseInt(endTime.split(':')[0]),
                endMinute: parseInt(endTime.split(':')[1]),
                duration: (new Date(st.endTime) - new Date(st.startTime)) / (1000 * 60), // minutes
                language: language,
                format: format,
                cinemaName: st.cinemaRoom?.cinemaComplex?.name || '',
                cinemaAddress: st.cinemaRoom?.cinemaComplex?.fullAddress || ''
              };
            }).filter(Boolean);
            allShowtimes.push(...mappedShowtimes);
          }
        }
        setShowtimes(allShowtimes);
      } catch {
        showNotification('Không thể tải lịch chiếu', 'error');
        setShowtimes([]);
      } finally {
        setLoadingShowtimes(false);
      }
  }, [selectedRooms, currentDate]);

  // Load showtimes for selected rooms and date range
  useEffect(() => {
    loadShowtimes();
  }, [loadShowtimes]);


  return {
    loadShowtimes,
  };
}
