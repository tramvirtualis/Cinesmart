export default function MovieInfoSection({
  movie,
  isFavorite,
  handleToggleFavorite,
  loadingFavorite,
  hasShowtimes,
  setShowBooking,
  setShowTrailer,
}) {
  return (
    <>
      <section className="section">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px' }}>
          <div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {movie.poster ? (
                <img src={movie.poster} alt={movie.title} className="card__img" />
              ) : (
                <div className="card__img" style={{ display: 'grid', placeItems: 'center', background: '#251e1f' }}>Không có poster</div>
              )}
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <h1 className="section__title" style={{ fontSize: 'clamp(24px, 3vw, 32px)', margin: 0, fontWeight: 900 }}>{movie.title || movie.originalTitle || ''}</h1>
              {movie.rating && (
                <span className="badge-rating" title="Độ tuổi khuyến nghị">{movie.rating}</span>
              )}
              {Array.isArray(movie.formats) && movie.formats.length > 0 && movie.formats.map((f) => (
                <span key={f} className="badge-format" title="Định dạng">{f}</span>
              ))}
              <button
                className={`favorite-btn ${isFavorite ? 'favorite-btn--active' : ''}`}
                onClick={handleToggleFavorite}
                disabled={loadingFavorite}
                aria-label={isFavorite ? 'Bỏ yêu thích' : 'Yêu thích'}
                title={isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>

            {/* Movie Info Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '20px' }}>
              <div className="movie-info-card">
                <div className="movie-info-card__icon" style={{ color: '#ffd159' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                    <rect x="2" y="4" width="20" height="16" rx="2" stroke="#ffd159"/>
                    <path d="M7 4v16M17 4v16M2 8h20M2 12h20M2 16h20" stroke="#ffd159"/>
                  </svg>
                </div>
                <div>
                  <div className="movie-info-card__label">Thể loại</div>
                  <div className="movie-info-card__value">{movie.genre || 'N/A'}</div>
                </div>
              </div>
              <div className="movie-info-card">
                <div className="movie-info-card__icon" style={{ color: '#ffd159' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                    <circle cx="12" cy="12" r="10" stroke="#ffd159"/>
                    <polyline points="12 6 12 12 16 14" stroke="#ffd159"/>
                  </svg>
                </div>
                <div>
                  <div className="movie-info-card__label">Thời lượng</div>
                  <div className="movie-info-card__value">{movie.duration || 0} phút</div>
                </div>
              </div>
              <div className="movie-info-card">
                <div className="movie-info-card__icon" style={{ color: '#ffd159' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                    <circle cx="12" cy="12" r="10" stroke="#ffd159"/>
                    <line x1="2" y1="12" x2="22" y2="12" stroke="#ffd159"/>
                    <line x1="12" y1="2" x2="12" y2="22" stroke="#ffd159"/>
                  </svg>
                </div>
                <div>
                  <div className="movie-info-card__label">Ngôn ngữ</div>
                  <div className="movie-info-card__value">{movie.language || 'Khác'}</div>
                </div>
              </div>
              <div className="movie-info-card">
                <div className="movie-info-card__icon" style={{ color: '#ffd159' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="#ffd159"/>
                    <line x1="16" y1="2" x2="16" y2="6" stroke="#ffd159"/>
                    <line x1="8" y1="2" x2="8" y2="6" stroke="#ffd159"/>
                    <line x1="3" y1="10" x2="21" y2="10" stroke="#ffd159"/>
                  </svg>
                </div>
                <div>
                  <div className="movie-info-card__label">Ngày phát hành</div>
                  <div className="movie-info-card__value">{movie.release || 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* Director & Cast Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div className="movie-detail-section">
                <div className="movie-detail-section__header">
                  <span className="movie-detail-section__icon" style={{ color: '#ffd159' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="#ffd159"/>
                      <line x1="9" y1="3" x2="9" y2="21" stroke="#ffd159"/>
                      <line x1="3" y1="9" x2="21" y2="9" stroke="#ffd159"/>
                    </svg>
                  </span>
                  <span className="movie-detail-section__title">Đạo diễn</span>
                </div>
                <div className="movie-detail-section__content">{movie.director || 'N/A'}</div>
              </div>
              <div className="movie-detail-section">
                <div className="movie-detail-section__header">
                  <span className="movie-detail-section__icon" style={{ color: '#ffd159' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="#ffd159"/>
                      <circle cx="12" cy="7" r="4" stroke="#ffd159"/>
                    </svg>
                  </span>
                  <span className="movie-detail-section__title">Diễn viên</span>
                </div>
                <div className="movie-detail-section__content">{movie.cast || 'N/A'}</div>
              </div>
            </div>

            {/* Synopsis Section */}
            <div className="movie-synopsis">
              <div className="movie-synopsis__header">
                <span className="movie-synopsis__icon" style={{ color: '#ffd159' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffd159" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159', stroke: '#ffd159' }}>
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="#ffd159"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="#ffd159"/>
                  </svg>
                </span>
                <span className="movie-synopsis__title">Nội dung</span>
              </div>
              <p className="movie-synopsis__text">{movie.desc || 'Chưa có mô tả'}</p>
            </div>

            {/* Action Buttons */}
            <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
              {movie.status !== 'ENDED' && hasShowtimes && (
                <button className="btn btn--primary" onClick={() => setShowBooking(true)} style={{ fontSize: '16px', padding: '14px 24px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 9a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9z"/>
                    <path d="M6 9v6M18 9v6"/>
                  </svg>
                  Mua vé
                </button>
              )}
              {movie.trailerURL && (
              <button className="btn btn--ghost" onClick={() => setShowTrailer(true)} style={{ fontSize: '16px', padding: '14px 24px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                Xem Trailer
              </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
