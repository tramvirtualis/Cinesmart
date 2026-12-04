import { useEffect } from 'react';
import movieService from '../../../services/movieService';
import showtimeService from '../../../services/showtimeService';

export default function useRoomShowtimes({ showShowtimeModal, movies, setLoadingMovies, setMovies, setSelectedCinema, setSelectedRoom, setEditingShowtime, setShowtimeForm, setShowtimeConflict, setShowShowtimeModal, setLoadingShowtimes, cinemas, setCinemas }) {
  // Load movies for showtime management
  useEffect(() => {
    const loadMovies = async () => {
      if (showShowtimeModal && !movies.length) {
        setLoadingMovies(true);
        try {
          const result = await movieService.getAllMoviesManager();
          if (result.success && result.data) {
            setMovies(result.data);
          }
        } catch (error) {
          console.error('Error loading movies:', error);
        } finally {
          setLoadingMovies(false);
        }
      }
    };
    loadMovies();
  }, [showShowtimeModal]);

  const openShowtimes = async (cinema, room) => {
    setSelectedCinema(cinema);
    setSelectedRoom(room);
    setEditingShowtime(null);
    setShowtimeForm({
      movieId: '',
      date: new Date().toISOString().slice(0,10),
      startTime: '',
      language: 'Phụ đề',
      format: room.roomType || '2D'
    });
    setShowtimeConflict(null);
    setShowShowtimeModal(true);

    // Load showtimes from API
    if (room.roomId) {
      setLoadingShowtimes(true);
      try {
        const result = await showtimeService.getShowtimesByRoomId(room.roomId);
        if (result.success && result.data) {
          // Map showtimes from API to format expected by UI
          const mappedShowtimes = result.data.map(st => {
            // Parse LocalDateTime from backend (format: "2025-11-15T19:30:00")
            const startDateTime = new Date(st.startTime);
            const endDateTime = new Date(st.endTime);
            const date = startDateTime.toISOString().split('T')[0];
            const startTime = startDateTime.toTimeString().slice(0, 5);
            const endTime = endDateTime.toTimeString().slice(0, 5);

            // Get movie info from movieVersion
            const movieId = st.movieVersion?.movie?.movieId || st.movieId;
            const language = showtimeService.mapLanguageFromBackend(st.movieVersion?.language || st.language);
            const format = showtimeService.mapRoomTypeFromBackend(st.movieVersion?.roomType || st.format);

            return {
              showtimeId: st.showtimeId,
              roomId: st.cinemaRoom?.roomId || room.roomId,
              movieId: movieId,
              date: date,
              startTime: startTime,
              endTime: endTime,
              language: language,
              format: format,
              movieTitle: st.movieVersion?.movie?.title || st.movieTitle
            };
          });

          // Update selectedRoom with showtimes
          const updatedRoom = {
            ...room,
            showtimes: mappedShowtimes
          };
          setSelectedRoom(updatedRoom);

          // Also update in cinemas state
          const cinemaIndex = cinemas.findIndex(c => c.complexId === cinema.complexId);
          if (cinemaIndex !== -1) {
            const roomIndex = cinemas[cinemaIndex].rooms.findIndex(r => r.roomId === room.roomId);
            if (roomIndex !== -1) {
              const updatedCinemas = [...cinemas];
              updatedCinemas[cinemaIndex].rooms[roomIndex] = updatedRoom;
              setCinemas(updatedCinemas);
            }
          }
        } else {
          // No showtimes or error, set empty array
          const updatedRoom = {
            ...room,
            showtimes: []
          };
          setSelectedRoom(updatedRoom);
        }
      } catch (error) {
        console.error('Error loading showtimes:', error);
        const updatedRoom = {
          ...room,
          showtimes: []
        };
        setSelectedRoom(updatedRoom);
      } finally {
        setLoadingShowtimes(false);
      }
    }
  };

  return {
    openShowtimes,
  };
}
