export default function MoviePagination({
  filteredMovies,
  totalPages,
  currentPage,
  setCurrentPage,
}) {
  return (
    <>
      {filteredMovies.length > 0 && totalPages > 1 && (() => {
        const getPageNumbers = () => {
          const pages = [];
          const maxVisible = 7;

          if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
              pages.push(i);
            }
          } else {
            pages.push(1);

            if (currentPage <= 4) {
              for (let i = 2; i <= 5; i++) {
                pages.push(i);
              }
              pages.push('ellipsis-end');
              pages.push(totalPages);
            } else if (currentPage >= totalPages - 3) {
              pages.push('ellipsis-start');
              for (let i = totalPages - 4; i <= totalPages; i++) {
                pages.push(i);
              }
            } else {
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
          <div className="movie-reviews-pagination mt-8 justify-center" style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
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
  );
}
