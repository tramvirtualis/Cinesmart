
export default function useReviewDisplay({ setExpandedReviews, expandedReviews }) {
  const toggleReview = (reviewId) => {
    setExpandedReviews(prev => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId);
      } else {
        newSet.add(reviewId);
      }
      return newSet;
    });
  };

  const isReviewExpanded = (reviewId) => {
    return expandedReviews.has(reviewId);
  };

  const shouldTruncate = (text, maxLength = 200) => {
    return text && text.length > maxLength;
  };

  const truncateText = (text, maxLength = 200) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const renderStars = (rating, showHalfStar = false) => {
    const numRating = parseFloat(rating);
    const fullStars = Math.floor(numRating);
    const hasHalfStar = numRating % 1 >= 0.5;

    return Array.from({ length: 5 }, (_, i) => {
      const isFullStar = i < fullStars;
      const isHalfStar = i === fullStars && hasHalfStar && showHalfStar;

      return (
        <span key={i} style={{ position: 'relative', display: 'inline-block', width: '20px', height: '20px' }}>
          {/* Background star (always empty outline) */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ 
              color: 'rgba(255, 255, 255, 0.3)',
              position: 'absolute',
              top: 0,
              left: 0
            }}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>

          {/* Foreground star (filled) */}
          {isFullStar && (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ 
                color: '#ffd159',
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: 1
              }}
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          )}

          {/* Half star */}
          {isHalfStar && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '10px',
              height: '20px',
              overflow: 'hidden',
              zIndex: 1
            }}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ 
                  color: '#ffd159',
                  position: 'absolute',
                  top: 0,
                  left: 0
                }}
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
          )}
        </span>
      );
    });
  };

  const formatShortDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };


  return {
    toggleReview,
    isReviewExpanded,
    shouldTruncate,
    truncateText,
    renderStars,
    formatShortDate,
  };
}
