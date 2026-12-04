import { useEffect, useCallback } from 'react';
import BookingModal from '../BookingModal.jsx';
import { movieService } from '../../services/movieService';
import { favoriteService } from '../../services/favoriteService';
import { cinemaComplexService } from '../../services/cinemaComplexService';
import scheduleService from '../../services/scheduleService';
import { buildDateOptionsFromShowtimes, buildFormatOptionsFromShowtimes } from '../../utils/showtimeGrouping';
import { mapMovieFromBackend } from './movieDetailMapper';

export default function useMovieDetailData({ movie, setBookingOptions, setHasShowtimes, id, setLoading, setError, setMovie, loadReviews, setIsFavorite, setLoadingShowtimes }) {
  // Set movieId in bookingOptions when movie is loaded
  useEffect(() => {
    if (movie && movie.movieId) {
      setBookingOptions(prev => ({
        ...prev,
        movieId: movie.movieId
      }));
      // Check if movie has showtimes
      checkMovieShowtimes(movie.movieId);
    }
  }, [movie]);

  // Check if movie has available showtimes
  const checkMovieShowtimes = async (movieId) => {
    if (!movieId) {
      setHasShowtimes(false);
      return;
    }

    try {
      const listings = await scheduleService.getListings({
        date: undefined, // Get all showtimes
        movieId: movieId,
        cinemaId: undefined
      });

      if (Array.isArray(listings) && listings.length > 0) {
        // Check if there are any future showtimes
        const now = new Date();
        const hasFutureShowtime = listings.some(item => {
          const startTime = item.startTime || item.startDateTime;
          if (!startTime) return false;
          const showtimeDate = new Date(startTime);
          return showtimeDate >= now;
        });
        setHasShowtimes(hasFutureShowtime);
      } else {
        setHasShowtimes(false);
      }
    } catch (err) {
      console.error('[MovieDetail] Error checking showtimes:', err);
      setHasShowtimes(false);
    }
  };

  // Load movie data from API
  useEffect(() => {
    const loadMovie = async () => {
      if (!id) return;

      setLoading(true);
      setError(null);

      try {
        // Check if id is a number (movieId) or string (title)
        const movieId = parseInt(id, 10);

        if (!isNaN(movieId)) {
          // id is a number, use it directly
          const result = await movieService.getPublicMovieById(movieId);
          if (result.success && result.data) {
            const mappedMovie = mapMovieFromBackend(result.data);
            setMovie(mappedMovie);

            // Load reviews and favorite status after movie is loaded
            loadReviews(movieId);
            checkFavoriteStatus(movieId);
            // Load booking data (cinemas) - showtimes will be loaded when modal opens
            loadBookingData(movieId);
          } else {
            setError(result.error || 'Không tìm thấy phim');
          }
        } else {
          // id is a string (title), need to search for movie by title
          const title = decodeURIComponent(id);
          const allMoviesResult = await movieService.getPublicMovies();

          if (allMoviesResult.success && allMoviesResult.data) {
            // Map movies from backend format
            const mappedMovies = allMoviesResult.data.map(m => movieService.mapMovieFromBackend(m));
            const foundMovie = mappedMovies.find(
              m => m.originalTitle && m.originalTitle.toLowerCase() === title.toLowerCase()
            );

            if (foundMovie) {
              setMovie(foundMovie);
              loadReviews(foundMovie.movieId);
              checkFavoriteStatus(foundMovie.movieId);
              loadBookingData(foundMovie.movieId);
            } else {
              setError('Không tìm thấy phim');
            }
          } else {
            setError('Không thể tải danh sách phim');
          }
        }
      } catch (err) {
        console.error('Error loading movie:', err);
        setError(err.message || 'Không thể tải thông tin phim');
      } finally {
        setLoading(false);
      }
    };

    loadMovie();
  }, [id]);

  // Check favorite status
  const checkFavoriteStatus = async (movieId) => {
    if (!movieId) return;

    try {
      const result = await favoriteService.checkFavorite(movieId);
      if (result.success) {
        setIsFavorite(result.hasFavorite);
      } else {
        // Nếu lỗi (có thể do chưa đăng nhập), mặc định là false
        setIsFavorite(false);
      }
    } catch (err) {
      console.error('Error checking favorite status:', err);
      setIsFavorite(false);
    }
  };

  // Load booking data (cinemas)
  const loadBookingData = async (movieId) => {
    if (!movieId) return;

    try {
      // Load cinemas
      const cinemasResult = await cinemaComplexService.getAllCinemaComplexes();
      if (!cinemasResult.success) {
        console.error('Failed to load cinemas:', cinemasResult.error);
        return;
      }

      const cinemas = (cinemasResult.data || []).map(c => ({
        id: c.complexId.toString(),
        name: c.name,
        province: c.addressProvince || ''
      }));

      setBookingOptions(prev => ({
        ...prev,
        movieId: movieId,
        cinemas: cinemas
      }));
    } catch (err) {
      console.error('Error loading booking data:', err);
    }
  };

  // Map formatLabel to display format - giống như Schedule.jsx
  const formatRoomType = useCallback((formatLabel) => {
    if (!formatLabel) return '';
    // Convert TYPE_2D -> 2D, TYPE_3D -> 3D, DELUXE -> DELUXE
    // formatLabel có thể là "TYPE_2D • VIETSUB" hoặc chỉ "TYPE_2D"
    const parts = formatLabel.split(' • ');
    const roomTypePart = parts[0];
    if (roomTypePart.startsWith('TYPE_')) {
      return roomTypePart.replace('TYPE_', '');
    }
    return roomTypePart;
  }, []);

  // Extract language from formatLabel and map to Vietnamese
  const extractLanguage = useCallback((formatLabel) => {
    if (!formatLabel) return '';
    // formatLabel có thể là "TYPE_2D • VIETSUB" hoặc chỉ "TYPE_2D"
    const parts = formatLabel.split(' • ');
    if (parts.length > 1) {
      const languagePart = parts[1];
      // Map language enum to Vietnamese
      const languageMapping = {
        'VIETSUB': 'Phụ đề',
        'VIETDUB': 'Lồng tiếng',
        'VIETNAMESE': 'Tiếng Việt',
      };
      return languageMapping[languagePart] || languagePart;
    }
    return '';
  }, []);

  // Load toàn bộ lịch chiếu một lần — filter chỉ xử lý phía client trong BookingModal
  const loadShowtimes = useCallback(async (movieId) => {
    if (!movieId) return;

    setLoadingShowtimes(true);
    try {
      const listings = await scheduleService.getListings({
        movieId,
      });

      if (!Array.isArray(listings) || listings.length === 0) {
        setBookingOptions((prev) => ({
          ...prev,
          showtimes: {},
          formats: ['Tất cả'],
          dates: [],
        }));
        return;
      }

      const showtimesByCinema = {};

      listings.forEach((item) => {
        const cinemaId = item.cinemaId?.toString();
        if (!cinemaId || !item.formatLabel) return;

        const format = formatRoomType(item.formatLabel);
        if (!format) return;

        if (!showtimesByCinema[cinemaId]) {
          showtimesByCinema[cinemaId] = {};
        }
        if (!showtimesByCinema[cinemaId][format]) {
          showtimesByCinema[cinemaId][format] = [];
        }

        const startTime = item.startTime ? new Date(item.startTime) : null;
        const time = startTime
          ? startTime.toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })
          : '';
        const dateKey = startTime ? startTime.toISOString().slice(0, 10) : null;

        if (!time) return;

        const showtimeData = {
          time,
          showtimeId: item.showtimeId,
          date: dateKey,
          startTime: item.startTime,
          language: extractLanguage(item.formatLabel),
        };

        const exists = showtimesByCinema[cinemaId][format].some(
          (st) => st.time === time && st.date === dateKey
        );
        if (!exists) {
          showtimesByCinema[cinemaId][format].push(showtimeData);
        }
      });

      Object.keys(showtimesByCinema).forEach((cinemaId) => {
        Object.keys(showtimesByCinema[cinemaId]).forEach((fmt) => {
          showtimesByCinema[cinemaId][fmt].sort((a, b) => a.time.localeCompare(b.time));
        });
      });

      setBookingOptions((prev) => ({
        ...prev,
        showtimes: showtimesByCinema,
        formats: buildFormatOptionsFromShowtimes(showtimesByCinema),
        dates: buildDateOptionsFromShowtimes(showtimesByCinema),
      }));
    } catch (err) {
      console.error('[MovieDetail] Error loading showtimes:', err);
      setBookingOptions((prev) => ({
        ...prev,
        showtimes: {},
        formats: ['Tất cả'],
        dates: [],
      }));
    } finally {
      setLoadingShowtimes(false);
    }
  }, [formatRoomType, extractLanguage]);


  return {
    loadShowtimes,
  };
}
