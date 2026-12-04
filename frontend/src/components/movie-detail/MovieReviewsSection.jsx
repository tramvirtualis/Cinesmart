export default function MovieReviewsSection({
  totalReviews,
  renderStars,
  averageRating,
  reviews,
  currentReviews,
  isReviewExpanded,
  shouldTruncate,
  truncateText,
  formatShortDate,
  handleOpenReportModal,
  reportingReviewId,
  toggleReview,
  totalPages,
  currentPage,
  setCurrentPage,
}) {
  return (
    <>
      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159' }}>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <h2 className="section__title" style={{ margin: 0 }}>Đánh giá</h2>
            </div>
            {totalReviews > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {renderStars(parseFloat(averageRating), true)}
                  </div>
                  <span style={{ fontSize: '20px', fontWeight: 800, color: '#ffd159' }}>
                    {averageRating}
                  </span>
                </div>
                <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px' }}>
                  ({totalReviews} đánh giá)
                </span>
              </div>
            )}
          </div>

          {reviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255, 255, 255, 0.6)' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 16px', opacity: 0.4 }}>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <p style={{ margin: 0, fontSize: '16px' }}>Chưa có đánh giá nào</p>
            </div>
          ) : (
            <>
              <div className="movie-reviews-list">
                {currentReviews.map((review) => {
                  const isExpanded = isReviewExpanded(review.id);
                  const hasLongReview = shouldTruncate(review.reviewText);
                  const displayText = isExpanded || !hasLongReview 
                    ? review.reviewText 
                    : truncateText(review.reviewText);

                  return (
                    <div key={review.id} className="movie-review-card">
                      <div className="movie-review-card__avatar">
                        <img src={review.avatar} alt={review.userName} />
                      </div>
                      <div className="movie-review-card__content">
                        <div className="movie-review-card__header">
                          <div className="movie-review-card__user-info">
                            <h4 className="movie-review-card__user-name">{review.userName}</h4>
                            <div className="movie-review-card__rating">
                              <div className="movie-review-card__stars">
                                {renderStars(review.rating)}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div className="movie-review-card__date">
                              {formatShortDate(review.reviewDate)}
                            </div>
                            {(() => {
                              const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                              const isOwnReview = review.userId && currentUser.userId && review.userId === currentUser.userId;

                              if (isOwnReview) {
                                return null; // Ẩn nút report cho review của chính mình
                              }

                              return (
                                <button
                                  onClick={() => handleOpenReportModal(review.id)}
                                  disabled={reportingReviewId === review.id}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: reportingReviewId === review.id ? 'wait' : 'pointer',
                                    padding: '4px 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    color: 'rgba(255,255,255,0.6)',
                                    transition: 'color 0.2s'
                                  }}
                                  onMouseEnter={(e) => {
                                    if (reportingReviewId !== review.id) {
                                      e.target.style.color = '#e83b41';
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (reportingReviewId !== review.id) {
                                      e.target.style.color = 'rgba(255,255,255,0.6)';
                                    }
                                  }}
                                  title="Báo cáo đánh giá này"
                                >
                                  <svg 
                                    width="18" 
                                    height="18" 
                                    viewBox="0 0 24 24" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    strokeWidth="2"
                                  >
                                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                                    <line x1="4" y1="22" x2="4" y2="15"></line>
                                  </svg>
                                </button>
                              );
                            })()}
                          </div>
                        </div>
                        <div className="movie-review-card__review">
                          <p className="movie-review-card__review-text">
                            {displayText}
                          </p>
                          {hasLongReview && (
                            <button
                              className="movie-review-card__expand"
                              onClick={() => toggleReview(review.id)}
                            >
                              <span>{isExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
                              <svg 
                                width="16" 
                                height="16" 
                                viewBox="0 0 24 24" 
                                fill="none" 
                                stroke="currentColor" 
                                strokeWidth="2"
                                style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 300ms ease' }}
                              >
                                <polyline points="6 9 12 15 18 9"></polyline>
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {totalPages > 1 && (() => {
                // Tính toán các trang cần hiển thị
                const getPageNumbers = () => {
                  const pages = [];
                  const maxVisible = 7; // Số trang tối đa hiển thị

                  if (totalPages <= maxVisible) {
                    // Nếu tổng số trang <= 7, hiển thị tất cả
                    for (let i = 1; i <= totalPages; i++) {
                      pages.push(i);
                    }
                  } else {
                    // Luôn hiển thị trang đầu
                    pages.push(1);

                    if (currentPage <= 4) {
                      // Gần đầu: 1, 2, 3, 4, 5, ..., totalPages
                      for (let i = 2; i <= 5; i++) {
                        pages.push(i);
                      }
                      pages.push('ellipsis-end');
                      pages.push(totalPages);
                    } else if (currentPage >= totalPages - 3) {
                      // Gần cuối: 1, ..., totalPages-4, totalPages-3, totalPages-2, totalPages-1, totalPages
                      pages.push('ellipsis-start');
                      for (let i = totalPages - 4; i <= totalPages; i++) {
                        pages.push(i);
                      }
                    } else {
                      // Ở giữa: 1, ..., currentPage-1, currentPage, currentPage+1, ..., totalPages
                      pages.push('ellipsis-start');
                      pages.push(currentPage - 1);
                      pages.push(currentPage);
                      pages.push(currentPage + 1);
                      pages.push('ellipsis-end');
                      pages.push(totalPages);
                    }
                  }

                  return pages;
                };

                const pageNumbers = getPageNumbers();

                return (
                  <div className="movie-reviews-pagination" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      className="movie-reviews-pagination__btn"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6"></polyline>
                      </svg>
                    </button>
                    {pageNumbers.map((page, index) => {
                      if (page === 'ellipsis-start' || page === 'ellipsis-end') {
                        return (
                          <span
                            key={`ellipsis-${index}`}
                            style={{
                              padding: '8px 4px',
                              color: 'rgba(255, 255, 255, 0.5)',
                              fontSize: '14px',
                              userSelect: 'none'
                            }}
                          >
                            ...
                          </span>
                        );
                      }
                      return (
                        <button
                          key={page}
                          className={`movie-reviews-pagination__btn movie-reviews-pagination__btn--number ${currentPage === page ? 'movie-reviews-pagination__btn--active' : ''}`}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      );
                    })}
                    <button
                      className="movie-reviews-pagination__btn"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </button>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </section>
    </>
  );
}
