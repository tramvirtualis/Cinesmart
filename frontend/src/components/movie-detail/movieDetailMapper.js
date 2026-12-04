import { enumService } from '../../services/enumService';
import { movieService } from '../../services/movieService';

// Chuyển dữ liệu phim từ API sang dạng trang chi tiết phim dùng
export const mapMovieFromBackend = (movieData) => {
  if (!movieData) return null;

  // Map age rating - hiển thị đúng format: 13+, 16+, 18+, P, K
  const ageRatingDisplay = enumService.mapAgeRatingToDisplay(movieData.ageRating);
  // Giữ nguyên format từ enumService (13+, 16+, 18+, P, K), không thêm prefix "T"
  const ratingBadge = ageRatingDisplay || 'P';

  // Map formats
  const formats = movieService.mapFormatsFromBackend(movieData.formats || []);

  // Map genres to Vietnamese string - handle both array and string formats
  let genreString = '';
  if (movieData.genre) {
    if (Array.isArray(movieData.genre)) {
      // If it's an array, map each genre to Vietnamese
      genreString = movieData.genre.map(g => {
        // Handle if genre is already an object with a property, or just a string
        let genreValue = typeof g === 'string' ? g : (g.value || g.name || g);
        // Convert to uppercase to match enum values
        genreValue = genreValue.toUpperCase();
        const mapped = enumService.mapGenreToVietnamese(genreValue);
        return mapped;
      }).filter(g => g && g !== 'N/A').join(', ');
    } else if (typeof movieData.genre === 'string') {
      // If it's a string, check if it's comma-separated or single value
      if (movieData.genre.includes(',')) {
        // Comma-separated string like "SCI_FI, ADVENTURE" or "ANIMATION, ADVENTURE, COMEDY"
        genreString = movieData.genre.split(',').map(g => {
          const trimmed = g.trim().toUpperCase();
          const mapped = enumService.mapGenreToVietnamese(trimmed);
          return mapped;
        }).filter(g => g && g !== 'N/A').join(', ');
      } else {
        // Single genre string
        const upperGenre = movieData.genre.toUpperCase();
        genreString = enumService.mapGenreToVietnamese(upperGenre);
      }
    } else {
      // If it's an object, try to extract the value
      const genreValue = (movieData.genre.value || movieData.genre.name || movieData.genre).toString().toUpperCase();
      genreString = enumService.mapGenreToVietnamese(genreValue);
    }
  }

  // Map languages
  const languages = movieData.languages || [];
  const languageDisplay = languages.length > 0 
    ? languages.map(lang => {
        const langMap = {
          'VIETSUB': 'Phụ đề',
          'VIETNAMESE': 'Tiếng Việt',
          'VIETDUB': 'Lồng tiếng'
        };
        return langMap[lang] || lang;
      }).join(', ')
    : 'Khác';

  // Format release date
  const releaseDate = movieData.releaseDate 
    ? new Date(movieData.releaseDate).toLocaleDateString('vi-VN', {
        weekday: 'long',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    : '';

  // Extract YouTube ID from trailerURL
  const trailerUrl = movieData.trailerURL || '';
  let trailerYoutubeId = '';
  if (trailerUrl) {
    const match = trailerUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    if (match) {
      trailerYoutubeId = match[1];
    }
  }

  return {
    movieId: movieData.movieId,
    id: movieData.movieId,
    title: movieData.title || '', // Title without rating badge
    originalTitle: movieData.title,
    duration: movieData.duration || 0,
    genre: genreString,
    genres: movieData.genre || [],
    formats: formats,
    language: languageDisplay,
    languages: languages,
    rating: ratingBadge,
    ageRating: movieData.ageRating,
    status: movieData.status || 'NOW_SHOWING',
    desc: movieData.description || '',
    director: movieData.director || '',
    cast: movieData.actor || '',
    poster: movieData.poster || '',
    release: releaseDate,
    releaseDate: movieData.releaseDate,
    trailerURL: trailerUrl,
    trailerYoutubeId: trailerYoutubeId
  };
};
