import { reviewService } from '../../services/reviewService';

export default function useMovieReviews({ setToast, navigate, setSelectedReviewId, setReportReason, setShowReportModal, reportReason, setReportingReviewId, selectedReviewId, setShowReportSuccess, setLoadingReviews, setReviews }) {
  // Handle open report modal
  const handleOpenReportModal = (reviewId) => {
    const token = localStorage.getItem('jwt');
    if (!token) {
      setToast({ message: 'Bạn cần đăng nhập để báo cáo đánh giá', type: 'warning' });
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      return;
    }
    setSelectedReviewId(reviewId);
    setReportReason('');
    setShowReportModal(true);
  };

  // Handle submit report
  const handleSubmitReport = async () => {
    if (!reportReason.trim()) {
      return;
    }

    setReportingReviewId(selectedReviewId);
    try {
      await reviewService.reportReview(selectedReviewId, reportReason.trim());
      setShowReportModal(false);
      setReportReason('');
      setSelectedReviewId(null);
      setShowReportSuccess(true);
      setTimeout(() => {
        setShowReportSuccess(false);
      }, 3000);
    } catch (err) {
      setToast({ message: err.message || 'Có lỗi xảy ra khi báo cáo đánh giá', type: 'error' });
    } finally {
      setReportingReviewId(null);
    }
  };

  // Load reviews
  const loadReviews = async (movieId) => {
    if (!movieId) return;

    setLoadingReviews(true);
    try {
      const reviewsData = await reviewService.getReviewsByMovie(movieId);
      const mappedReviews = reviewsData.map(review => ({
        id: review.reviewId,
        userId: review.userId,
        userName: review.username || review.userName || review.user?.name || 'Người dùng',
        avatar: review.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.username || review.userName || 'User')}&background=e83b41&color=fff&size=128`,
        rating: review.rating || 0,
        reviewText: review.context || review.reviewText || '',
        reviewDate: review.createdAt || review.createdUpdate || new Date().toISOString().split('T')[0]
      }));
      setReviews(mappedReviews);
    } catch (err) {
      console.error('Error loading reviews:', err);
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  };

  return {
    handleOpenReportModal,
    handleSubmitReport,
    loadReviews,
  };
}
