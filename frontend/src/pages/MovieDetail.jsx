import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import BookingModal from '../components/BookingModal.jsx';
import AgeConfirmationModal from '../components/AgeConfirmationModal.jsx';
import { Toast } from '../components/AdminDashboard/NotificationSystem.jsx';
import { favoriteService } from '../services/favoriteService';
import MovieInfoSection from '../components/movie-detail/MovieInfoSection.jsx';
import MovieReviewsSection from '../components/movie-detail/MovieReviewsSection.jsx';
import TrailerOverlay from '../components/movie-detail/TrailerOverlay.jsx';
import ReportReviewModal from '../components/movie-detail/ReportReviewModal.jsx';
import ReportSuccessToast from '../components/movie-detail/ReportSuccessToast.jsx';
import useReviewDisplay from '../components/movie-detail/useReviewDisplay.jsx';
import useMovieReviews from '../components/movie-detail/useMovieReviews';
import useMovieDetailData from '../components/movie-detail/useMovieDetailData';

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // State for movie data
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [, setLoadingReviews] = useState(false);

  const [showBooking, setShowBooking] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingFavorite, setLoadingFavorite] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState(new Set());
  const [reportingReviewId, setReportingReviewId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [reportReason, setReportReason] = useState('');
  const [showReportSuccess, setShowReportSuccess] = useState(false);
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const reviewsPerPage = 4;
  const [showAgeConfirmModal, setShowAgeConfirmModal] = useState(false);
  const [pendingBookingUrl, setPendingBookingUrl] = useState(null);
  const [bookingOptions, setBookingOptions] = useState({
    movieId: null,
    cinemas: [],
    formats: ['Tất cả'],
    dates: [],
    showtimes: {},
  });
  const [loadingShowtimes, setLoadingShowtimes] = useState(false);
  const [hasShowtimes, setHasShowtimes] = useState(false);
  
  const {
    handleOpenReportModal,
    handleSubmitReport,
    loadReviews,
  } = useMovieReviews({ setToast, navigate, setSelectedReviewId, setReportReason, setShowReportModal, reportReason, setReportingReviewId, selectedReviewId, setShowReportSuccess, setLoadingReviews, setReviews });
  const {
    loadShowtimes,
  } = useMovieDetailData({ movie, setBookingOptions, setHasShowtimes, id, setLoading, setError, setMovie, loadReviews, setIsFavorite, setLoadingShowtimes });
  // Toggle favorite
  const handleToggleFavorite = async () => {
    if (!movie || !movie.movieId) return;

    const token = localStorage.getItem('jwt');
    if (!token) {
      setToast({ message: 'Vui lòng đăng nhập để thêm phim vào yêu thích', type: 'warning' });
      return;
    }

    setLoadingFavorite(true);
    try {
      if (isFavorite) {
        // Remove from favorites
        const result = await favoriteService.removeFavorite(movie.movieId);
        if (result.success) {
          setIsFavorite(false);
          setToast({ message: 'Đã xóa phim khỏi yêu thích', type: 'success' });
        } else {
          setToast({ message: result.error || 'Không thể xóa phim khỏi yêu thích', type: 'error' });
        }
      } else {
        // Add to favorites
        const result = await favoriteService.addFavorite(movie.movieId);
        if (result.success) {
          setIsFavorite(true);
          setToast({ message: 'Đã thêm phim vào yêu thích', type: 'success' });
        } else {
          setToast({ message: result.error || 'Không thể thêm phim vào yêu thích', type: 'error' });
        }
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      setToast({ message: err.message || 'Có lỗi xảy ra', type: 'error' });
    } finally {
      setLoadingFavorite(false);
    }
  };




  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;
  const totalReviews = reviews.length;
  const totalPages = Math.ceil(reviews.length / reviewsPerPage);
  const startIndex = (currentPage - 1) * reviewsPerPage;
  const endIndex = startIndex + reviewsPerPage;
  const currentReviews = reviews.slice(startIndex, endIndex);

  const {
    toggleReview,
    isReviewExpanded,
    shouldTruncate,
    truncateText,
    renderStars,
    formatShortDate,
  } = useReviewDisplay({ setExpandedReviews, expandedReviews });
  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen cinema-mood">
        <Header />
        <main className="main">
          <section className="section">
            <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: '18px', color: 'rgba(255, 255, 255, 0.6)' }}>Đang tải thông tin phim...</div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !movie) {
    return (
      <div className="min-h-screen cinema-mood">
        <Header />
        <main className="main">
          <section className="section">
            <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: '18px', color: '#e83b41', marginBottom: '16px' }}>
                {error || 'Không tìm thấy phim'}
              </div>
              <button 
                className="btn btn--primary"
                onClick={() => navigate('/')}
                style={{ padding: '12px 24px' }}
              >
                Về trang chủ
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  // YouTube video ID từ trailerURL
  const trailerYoutubeId = movie.trailerYoutubeId || '8hP9D6kZseM';

  return (
    <div className="min-h-screen cinema-mood">
      <Header />

      <main className="main">
        <MovieInfoSection
          movie={movie}
          isFavorite={isFavorite}
          handleToggleFavorite={handleToggleFavorite}
          loadingFavorite={loadingFavorite}
          hasShowtimes={hasShowtimes}
          setShowBooking={setShowBooking}
          setShowTrailer={setShowTrailer}
        />

        <MovieReviewsSection
          totalReviews={totalReviews}
          renderStars={renderStars}
          averageRating={averageRating}
          reviews={reviews}
          currentReviews={currentReviews}
          isReviewExpanded={isReviewExpanded}
          shouldTruncate={shouldTruncate}
          truncateText={truncateText}
          formatShortDate={formatShortDate}
          handleOpenReportModal={handleOpenReportModal}
          reportingReviewId={reportingReviewId}
          toggleReview={toggleReview}
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </main>

      <BookingModal
        isOpen={showBooking}
        onClose={() => {
          console.log('[MovieDetail] Closing booking modal');
          setShowBooking(false);
        }}
        movieTitle={movie.title || movie.originalTitle || ''}
        onShowtimeClick={(bookingUrl) => {
          console.log('[MovieDetail] Showtime clicked, booking URL:', bookingUrl);
          // Nếu phim là P (mọi độ tuổi), bỏ qua modal xác nhận độ tuổi
          if (movie.rating === 'P') {
            // Convert hash URL (#booking?params) to path URL (/booking?params)
            let bookingPath = bookingUrl;
            if (bookingPath.startsWith('#')) {
              bookingPath = bookingPath.replace('#', '');
            }
            if (bookingPath.startsWith('booking')) {
              bookingPath = '/' + bookingPath;
            }
            navigate(bookingPath);
            setShowBooking(false); // Đóng modal chọn suất
          } else {
            // Phim có độ tuổi giới hạn, cần xác nhận
            setPendingBookingUrl(bookingUrl);
            setShowAgeConfirmModal(true);
            setShowBooking(false); // Đóng modal chọn suất
          }
        }}
        onLoadShowtimes={loadShowtimes}
        loadingShowtimes={loadingShowtimes}
        options={{
          ...bookingOptions,
          movieId: movie.movieId || Number(id)
        }}
      />

      {/* Age Confirmation Modal */}
      <AgeConfirmationModal
        isOpen={showAgeConfirmModal}
        onClose={() => {
          setShowAgeConfirmModal(false);
          setPendingBookingUrl(null);
        }}
        onConfirm={() => {
          if (!pendingBookingUrl) return;
          // Convert hash URL (#booking?params) to path URL (/booking?params)
          let bookingPath = pendingBookingUrl;
          if (bookingPath.startsWith('#')) {
            bookingPath = bookingPath.replace('#', '');
          }
          if (bookingPath.startsWith('booking')) {
            bookingPath = '/' + bookingPath;
          }
          navigate(bookingPath);
          setShowAgeConfirmModal(false);
          setPendingBookingUrl(null);
        }}
        movieTitle={movie?.originalTitle || movie?.title?.replace(/\s*\(T\d+\)\s*/g, '')}
        ageRating={movie?.ageRating}
      />

      <TrailerOverlay
        showTrailer={showTrailer}
        setShowTrailer={setShowTrailer}
        trailerYoutubeId={trailerYoutubeId}
      />

      {/* Report Review Modal */}
      <ReportReviewModal
        showReportModal={showReportModal}
        setShowReportModal={setShowReportModal}
        setReportReason={setReportReason}
        setSelectedReviewId={setSelectedReviewId}
        reportReason={reportReason}
        handleSubmitReport={handleSubmitReport}
        reportingReviewId={reportingReviewId}
        selectedReviewId={selectedReviewId}
      />

      {/* Report Success Notification */}
      <ReportSuccessToast
        showReportSuccess={showReportSuccess}
      />

      <Footer />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}