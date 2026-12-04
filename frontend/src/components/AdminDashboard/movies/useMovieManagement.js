import { useState, useEffect } from 'react';
import { movieService } from '../../../services/movieService';
import { useEnums } from '../../../hooks/useEnums';
import { enumService } from '../../../services/enumService';
import cloudinaryService from '../../../services/cloudinaryService';

export default function useMovieManagement({ movies: initialMoviesList, onMoviesChange }) {
  const { enums, loading: enumsLoading } = useEnums();
  const [movies, setMovies] = useState(initialMoviesList);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGenre, setFilterGenre] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const [showModal, setShowModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    genre: [], // Changed to array for multiple genres
    duration: '',
    releaseDate: '',
    ageRating: '',
    actor: '',
    director: '',
    description: '',
    trailerURL: '',
    poster: '',
    posterFile: null,
    status: '', // Chỉ dùng để đánh dấu ENDED thủ công, COMING_SOON và NOW_SHOWING tự động tính
    languages: [],
    formats: []
  });
  const [, setPosterPreview] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [notification, setNotification] = useState(null);

  // Notification component
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    // Hiển thị lâu hơn cho lỗi để người dùng có thời gian đọc
    const duration = type === 'error' ? 6000 : 3000;
    setTimeout(() => {
      setNotification(null);
    }, duration);
  };

  // Use mapping functions from movieService
  const {
    extractFormatsAndLanguages,
    mapMoviesFromBackend,
    mapMovieFromBackend,
    mapMovieToBackend
  } = movieService;

  // Load movies from API on mount
  useEffect(() => {
    const loadMovies = async () => {
      // Kiểm tra token trước
      const token = localStorage.getItem('jwt');
      if (!token) {
        setError('Vui lòng đăng nhập để tiếp tục');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await movieService.getAllMovies();
        if (result.success) {
          // Map movies from backend format to frontend format
          const mappedMovies = mapMoviesFromBackend(result.data || []);
          setMovies(mappedMovies);
          if (onMoviesChange) {
            onMoviesChange(mappedMovies);
          }
        } else {
          setError(result.error);
          // Nếu lỗi là về authentication, có thể cần redirect
          if (result.error.includes('đăng nhập') || result.error.includes('hết hạn')) {
            setTimeout(() => {
              window.location.href = '/signin';
            }, 2000);
          }
        }
      } catch (err) {
        setError(err.message || 'Không thể tải danh sách phim');
      } finally {
        setLoading(false);
      }
    };
    loadMovies();
  }, []); // Only run on mount

  // Sync with parent movies when they change (for backward compatibility)
  useEffect(() => {
    if (initialMoviesList && initialMoviesList.length > 0 && movies.length === 0) {
      setMovies(initialMoviesList);
    }
  }, [initialMoviesList]);

  // Update parent when movies change
  useEffect(() => {
    if (onMoviesChange) {
      onMoviesChange(movies);
    }
  }, [movies, onMoviesChange]);

  // Filter movies
  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movie.director.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movie.actor.toLowerCase().includes(searchTerm.toLowerCase());
    // Support both single genre (string) and multiple genres (array)
    const movieGenres = Array.isArray(movie.genre) ? movie.genre : [movie.genre];
    const matchesGenre = !filterGenre || movieGenres.includes(filterGenre);
    const matchesStatus = !filterStatus || movie.status === filterStatus;
    return matchesSearch && matchesGenre && matchesStatus;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentMovies = filteredMovies.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterGenre, filterStatus]);

  // Handle poster file upload
  const handlePosterUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showNotification('Vui lòng chọn file hình ảnh', 'error');
        return;
      }
      // Tăng giới hạn file size lên 10MB để hỗ trợ ảnh chất lượng cao
      if (file.size > 10 * 1024 * 1024) {
        showNotification('Kích thước file không được vượt quá 10MB', 'error');
        return;
      }

      // Show loading state
      setLoading(true);

      try {
        // Upload to Cloudinary
        const result = await cloudinaryService.uploadSingle(file);

        if (result.success && result.url) {
          setFormData({ ...formData, posterFile: file, poster: result.url });
          setPosterPreview(result.url);
          showNotification('Upload poster thành công', 'success');
        } else {
          const errorMsg = result.error || 'Upload poster thất bại';
          showNotification(errorMsg, 'error');
          console.error('Upload failed:', result);
        }
      } catch (error) {
        console.error('Upload error:', error);
        showNotification(error.message || 'Có lỗi xảy ra khi upload poster', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // Remove poster
  const handleRemovePoster = () => {
    setFormData({ ...formData, posterFile: null, poster: '' });
    setPosterPreview('');
  };

  // Open add movie modal
  const handleAddMovie = () => {
    setEditingMovie(null);
    setFormData({
      title: '',
      genre: [], // Changed to array
      duration: '',
      releaseDate: '',
      ageRating: '',
      actor: '',
      director: '',
      description: '',
      trailerURL: '',
      poster: '',
      posterFile: null,
      status: 'COMING_SOON',
      languages: [],
      formats: []
    });
    setPosterPreview('');
    setValidationErrors({}); // Clear validation errors
    setShowModal(true);
  };

  // Open edit movie modal
  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    // Map movie to frontend format first
    const mappedMovie = mapMovieFromBackend(movie);
    // Extract formats và languages từ movie
    const { formats, languages } = extractFormatsAndLanguages(movie);
    // Handle genre: convert to array if it's a string (backward compatibility)
    const movieGenres = Array.isArray(movie.genre) ? movie.genre : (movie.genre ? [movie.genre] : []);

    setFormData({
      title: movie.title,
      genre: movieGenres, // Always array
      duration: movie.duration.toString(),
      releaseDate: movie.releaseDate,
      ageRating: mappedMovie.ageRating, // Đã được map từ backend format
      actor: movie.actor,
      director: movie.director,
      description: movie.description,
      trailerURL: movie.trailerURL,
      poster: movie.poster,
      posterFile: null,
      status: movie.status || '', // Lưu status hiện tại để có thể đánh dấu ENDED
      languages: languages,
      formats: formats
    });
    setPosterPreview(movie.poster || '');
    setValidationErrors({}); // Clear validation errors
    setShowModal(true);
  };

  // Save movie
  const handleSaveMovie = async () => {
    // Basic client-side validation chỉ để UX tốt hơn (không duplicate business rules)
    // Backend DTO đã có validation đầy đủ, sẽ trả về lỗi nếu có
    const errors = {};

    // Chỉ validate những trường cơ bản nhất để tránh gọi API không cần thiết
    if (!formData.title || formData.title.trim() === '') {
      errors.title = 'Tên phim không được để trống';
    }
    if (!formData.genre || formData.genre.length === 0) {
      errors.genre = 'Vui lòng chọn ít nhất 1 thể loại';
    }
    if (!formData.poster || formData.poster.trim() === '') {
      errors.poster = 'Vui lòng upload poster';
    }
    // Định dạng: yêu cầu chọn ít nhất 1 định dạng chiếu
    if (!formData.formats || formData.formats.length === 0) {
      errors.formats = 'Vui lòng chọn ít nhất 1 định dạng chiếu';
    }
    // Ngôn ngữ: yêu cầu chọn ít nhất 1 ngôn ngữ
    if (!formData.languages || formData.languages.length === 0) {
      errors.languages = 'Vui lòng chọn ít nhất 1 ngôn ngữ';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      // Scroll to top của modal để người dùng thấy lỗi
      const modalContent = document.querySelector('.movie-modal__content');
      if (modalContent) {
        modalContent.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    // Clear validation errors
    setValidationErrors({});

    setLoading(true);
    setError(null);

    try {
      // Use poster URL from Cloudinary
      const posterValue = formData.poster;

      // Prepare movie data for API (map to backend format)
      const movieData = mapMovieToBackend({
        title: formData.title,
        genre: formData.genre, // Already an array
        duration: parseInt(formData.duration),
        releaseDate: formData.releaseDate,
        ageRating: formData.ageRating,
        actor: formData.actor || '',
        director: formData.director || '',
        description: formData.description || '',
        trailerURL: formData.trailerURL || '',
        poster: posterValue, // Có thể là URL dài hoặc base64
        // Chỉ gửi status nếu là ENDED (đánh dấu thủ công), còn lại để backend tự tính
        status: formData.status === 'ENDED' ? 'ENDED' : undefined,
        formats: formData.formats,
        languages: formData.languages // Languages đã đúng format (VIETSUB, VIETNAMESE, VIETDUB)
      });

      let result;
      if (editingMovie) {
        // Update existing movie
        result = await movieService.updateMovie(editingMovie.movieId, movieData);
      } else {
        // Create new movie
        result = await movieService.createMovie(movieData);
      }

      if (result.success) {
        // Reload movies from API
        const moviesResult = await movieService.getAllMovies();
        if (moviesResult.success) {
          const mappedMovies = mapMoviesFromBackend(moviesResult.data || []);
          setMovies(mappedMovies);
          if (onMoviesChange) {
            onMoviesChange(mappedMovies);
          }
        }
        setShowModal(false);
        setEditingMovie(null);
        setPosterPreview('');
        showNotification(result.message || (editingMovie ? 'Cập nhật phim thành công' : 'Tạo phim thành công'), 'success');
      } else {
        // Backend validation errors sẽ được trả về trong result.error hoặc result.validationErrors
        const errorMessage = result.error || 'Có lỗi xảy ra';
        let hasValidationErrors = false;

        // Nếu có validationErrors object từ backend (nếu backend trả về errors object)
        if (result.validationErrors && typeof result.validationErrors === 'object') {
          setValidationErrors(result.validationErrors);
          hasValidationErrors = Object.keys(result.validationErrors).length > 0;
        }
        // Nếu error message chứa validation errors từ backend (format: "field: message, field2: message2")
        else if (errorMessage.includes(':')) {
          const backendErrors = {};
          const errorParts = errorMessage.split(',');
          errorParts.forEach(part => {
            const [field, message] = part.split(':').map(s => s.trim());
            if (field && message) {
              // Map backend field names to frontend field names if needed
              const frontendField = field; // Usually same, but can map if different
              backendErrors[frontendField] = message;
            }
          });

          if (Object.keys(backendErrors).length > 0) {
            setValidationErrors(backendErrors);
            hasValidationErrors = true;
          }
        }

        // Scroll to top để người dùng thấy lỗi nếu có validation errors
        if (hasValidationErrors) {
          const modalContent = document.querySelector('.movie-modal__content');
          if (modalContent) {
            modalContent.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }

        // Kiểm tra xem có phải lỗi về suất chiếu trong tương lai không (đã hiển thị trong modal)
        const isShowtimeError = errorMessage.includes('suất chiếu trong tương lai') || 
                                errorMessage.includes('vé đã được đặt cho các suất chiếu');

        // Chỉ hiển thị notification nếu không có validation errors và không phải lỗi showtime
        // (validation errors và showtime errors đã hiển thị trong modal)
        if (!hasValidationErrors && !isShowtimeError) {
          setError(errorMessage);
          showNotification(errorMessage, 'error');
        } else {
          // Nếu có validation errors hoặc showtime error, chỉ set error state, không hiển thị notification (để tránh duplicate)
          if (isShowtimeError) {
            setError(errorMessage);
          } else {
            setError(null);
          }
        }
      }
    } catch (err) {
      // Chỉ hiển thị notification trong catch nếu không phải là lỗi từ result.success === false
      // (vì lỗi đó đã được xử lý ở else block trên)
      const errorMessage = err.message || 'Có lỗi xảy ra';
      setError(errorMessage);
      showNotification(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Delete movie
  const handleDeleteMovie = async (movieId) => {
    setLoading(true);
    setError(null);

    try {
      const result = await movieService.deleteMovie(movieId);
      if (result.success) {
        // Reload movies from API
        const moviesResult = await movieService.getAllMovies();
        if (moviesResult.success) {
          const mappedMovies = mapMoviesFromBackend(moviesResult.data || []);
          setMovies(mappedMovies);
          if (onMoviesChange) {
            onMoviesChange(mappedMovies);
          }
        }
        setDeleteConfirm(null);
        showNotification(result.message || 'Xóa phim thành công', 'success');
      } else {
        setDeleteConfirm(null); // Đóng modal khi xóa thất bại
        setError(result.error);
        showNotification(result.error || 'Có lỗi xảy ra', 'error');
      }
    } catch (err) {
      setDeleteConfirm(null); // Đóng modal khi có lỗi
      setError(err.message || 'Có lỗi xảy ra');
      showNotification(err.message || 'Có lỗi xảy ra', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Format genre for display - Map to Vietnamese
  const formatGenre = (genre) => {
    if (!genre) return '';
    return enumService.mapGenreToVietnamese(genre);
  };

  // Format status for display
  const formatStatus = (status) => {
    const statusMap = {
      'COMING_SOON': 'Sắp chiếu',
      'NOW_SHOWING': 'Đang chiếu',
      'ENDED': 'Đã kết thúc'
    };
    return statusMap[status] || status;
  };

  // Get status badge color
  const getStatusColor = (status) => {
    const colorMap = {
      'COMING_SOON': '#ff9800',
      'NOW_SHOWING': '#4caf50',
      'ENDED': '#9e9e9e'
    };
    return colorMap[status] || '#9e9e9e';
  };


  return {
    enums,
    enumsLoading,
    movies,
    searchTerm,
    setSearchTerm,
    filterGenre,
    setFilterGenre,
    filterStatus,
    setFilterStatus,
    viewMode,
    setViewMode,
    currentPage,
    setCurrentPage,
    showModal,
    setShowModal,
    editingMovie,
    deleteConfirm,
    setDeleteConfirm,
    loading,
    error,
    setError,
    formData,
    setFormData,
    setPosterPreview,
    validationErrors,
    setValidationErrors,
    notification,
    setNotification,
    filteredMovies,
    totalPages,
    currentMovies,
    handlePosterUpload,
    handleRemovePoster,
    handleAddMovie,
    handleEditMovie,
    handleSaveMovie,
    handleDeleteMovie,
    formatGenre,
    formatStatus,
    getStatusColor,
  };
}
