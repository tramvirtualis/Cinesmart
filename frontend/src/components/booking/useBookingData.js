import { useState, useEffect } from 'react';
import { cinemaRoomService } from '../../services/cinemaRoomService';
import showtimeService from '../../services/showtimeService';
import { movieService } from '../../services/movieService';
import { cinemaComplexService } from '../../services/cinemaComplexService';

export default function useBookingData({ movieIdFromUrl, selectedMovie, setMovieData, cinemaIdFromUrl, selectedCinema, setCinemaData, setPricesData, setSelectedMovie, setSelectedCinema, showtimeFromUrl, setStep, showtimeIdFromUrl, selectedShowtime, setSelectedShowtime, dateFromUrl }) {
  // Load movie, cinema, and prices from database
  useEffect(() => {
    const loadData = async () => {
      // Load movie if movieId exists
      if (movieIdFromUrl || selectedMovie) {
        const movieId = movieIdFromUrl || selectedMovie;
        try {
          const movieResult = await movieService.getPublicMovieById(Number(movieId));
          if (movieResult.success && movieResult.data) {
            setMovieData(movieResult.data);
          }
        } catch (error) {
          console.error('Error loading movie:', error);
        }
      }

      // Load cinema if cinemaId exists
      if (cinemaIdFromUrl || selectedCinema) {
        const cinemaId = cinemaIdFromUrl || selectedCinema;
        try {
          const cinemaResult = await cinemaComplexService.getPublicCinemaComplexById(Number(cinemaId));
          if (cinemaResult.success && cinemaResult.data) {
            setCinemaData(cinemaResult.data);
          }
        } catch (error) {
          console.error('Error loading cinema:', error);
        }
      }

      // Load prices
      try {
        const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
        const response = await fetch(`${apiBase}/public/prices`);
        const result = await response.json();
        if (result.success && result.data) {
          // Map prices from backend format to frontend format
          const mappedPrices = result.data.map(p => ({
            roomType: cinemaRoomService.mapRoomTypeFromBackend(p.roomType), // Map TYPE_2D -> 2D
            seatType: p.seatType,
            price: p.price ? Number(p.price) : 0
          }));
          setPricesData(mappedPrices);
        }
      } catch (error) {
        console.error('Error loading prices:', error);
      }
    };

    loadData();
  }, [movieIdFromUrl, selectedMovie, cinemaIdFromUrl, selectedCinema]);

  // Update state when URL params change
  useEffect(() => {
    if (movieIdFromUrl) setSelectedMovie(movieIdFromUrl);
    if (cinemaIdFromUrl) setSelectedCinema(cinemaIdFromUrl);
    if (movieIdFromUrl && cinemaIdFromUrl && showtimeFromUrl) {
      setStep(2);
    }
  }, [movieIdFromUrl, cinemaIdFromUrl, showtimeFromUrl]);

  const [loadingShowtime, setLoadingShowtime] = useState(false);
  const [showtimeError, setShowtimeError] = useState(null);

  // Initialize showtime from URL params - load from database
  useEffect(() => {
    // Priority 1: If showtimeId is provided (with or without movieId), load showtime directly by ID
    if (showtimeIdFromUrl && !selectedShowtime && !loadingShowtime) {
      const loadShowtimeById = async () => {
        setLoadingShowtime(true);
        setShowtimeError(null);
        try {
          const showtimeResult = await showtimeService.getShowtimeById(Number(showtimeIdFromUrl));

          if (showtimeResult.success && showtimeResult.data) {
            const st = showtimeResult.data;

            // Validate required fields
            if (!st.showtimeId || !st.cinemaRoomId) {
              throw new Error('Dữ liệu suất chiếu không đầy đủ');
            }

            const mockShowtime = {
              showtimeId: st.showtimeId,
              movieId: st.movieId || Number(movieIdFromUrl),
              roomId: st.cinemaRoomId,
              startTime: st.startTime,
              endTime: st.endTime,
              basePrice: st.basePrice,
              adjustedPrice: st.adjustedPrice
            };
            setSelectedShowtime(mockShowtime);

            // Set movie and cinema from showtime data if available
            if (st.movieId) {
              setSelectedMovie(String(st.movieId));
            } else if (movieIdFromUrl) {
              setSelectedMovie(movieIdFromUrl);
            }

            if (st.cinemaComplexId) {
              setSelectedCinema(String(st.cinemaComplexId));
            } else if (cinemaIdFromUrl) {
              setSelectedCinema(cinemaIdFromUrl);
            }

            // Directly go to step 2 (seat selection) since we have showtime
            setStep(2);
          } else {
            const errorMsg = showtimeResult.error || 'Không thể tải thông tin suất chiếu';
            console.error('[BookTicket] Failed to load showtime:', errorMsg);
            setShowtimeError(errorMsg);
          }
        } catch (error) {
          console.error('[BookTicket] Error loading showtime by ID:', error);
          setShowtimeError(error.message || 'Có lỗi xảy ra khi tải thông tin suất chiếu');
        } finally {
          setLoadingShowtime(false);
        }
      };

      loadShowtimeById();
    } else if (movieIdFromUrl && cinemaIdFromUrl && showtimeFromUrl && dateFromUrl && !selectedShowtime && !showtimeIdFromUrl && !loadingShowtime) {
      // Fallback: Load by time matching (old method)
      const [hours, minutes] = showtimeFromUrl.split(':');
      const showtimeDate = new Date(dateFromUrl);
      showtimeDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const loadShowtime = async () => {
        setLoadingShowtime(true);
        setShowtimeError(null);
        try {
          const showtimeResult = await showtimeService.getPublicShowtimes(
            Number(movieIdFromUrl),
            null,
            dateFromUrl
          );
          if (showtimeResult.success && showtimeResult.data) {
            const matchingShowtime = showtimeResult.data.find(st => {
              const stTime = new Date(st.startTime);
              return stTime.getHours() === parseInt(hours) &&
                stTime.getMinutes() === parseInt(minutes) &&
                String(st.cinemaComplexId) === String(cinemaIdFromUrl);
            });
            if (matchingShowtime) {
              const mockShowtime = {
                showtimeId: matchingShowtime.showtimeId,
                movieId: Number(movieIdFromUrl),
                roomId: matchingShowtime.cinemaRoomId,
                startTime: matchingShowtime.startTime,
                endTime: matchingShowtime.endTime,
                basePrice: matchingShowtime.basePrice,
                adjustedPrice: matchingShowtime.adjustedPrice
              };
              setSelectedShowtime(mockShowtime);
              setSelectedCinema(String(matchingShowtime.cinemaComplexId));
              setSelectedMovie(movieIdFromUrl);
              setStep(2);
            } else {
              setShowtimeError('Không tìm thấy suất chiếu phù hợp');
            }
          } else {
            setShowtimeError(showtimeResult.error || 'Không thể tải danh sách suất chiếu');
          }
        } catch (error) {
          console.error('[BookTicket] Error loading showtime:', error);
          setShowtimeError(error.message || 'Có lỗi xảy ra khi tải thông tin suất chiếu');
        } finally {
          setLoadingShowtime(false);
        }
      };

      loadShowtime();
    }
  }, [movieIdFromUrl, cinemaIdFromUrl, showtimeFromUrl, dateFromUrl, showtimeIdFromUrl, selectedShowtime, loadingShowtime]);


  return {
    loadingShowtime,
    showtimeError,
  };
}
