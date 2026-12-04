import ConfirmDeleteModal from '../Common/ConfirmDeleteModal';
import MovieNotification from './movies/MovieNotification.jsx';
import MovieErrorModal from './movies/MovieErrorModal.jsx';
import MovieFilters from './movies/MovieFilters.jsx';
import MovieList from './movies/MovieList.jsx';
import MoviePagination from './movies/MoviePagination.jsx';
import MovieFormModal from './movies/MovieFormModal.jsx';
import useMovieManagement from './movies/useMovieManagement';

// Movie Management Component
function MovieManagement({ movies: initialMoviesList, onMoviesChange }) {
  const {
    enums,
    enumsLoading,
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
  } = useMovieManagement({ movies: initialMoviesList, onMoviesChange });
  return (
    <>
      {/* Notification Toast - Hiển thị bên ngoài modal (sau khi modal đóng) */}
      <MovieNotification
        notification={notification}
        showModal={showModal}
        setNotification={setNotification}
      />
    <div className="movie-management">
      {/* Error Modal Popup - Only show when form modal is NOT open */}
      <MovieErrorModal
        error={error}
        showModal={showModal}
        setError={setError}
      />

      {/* Loading indicator - Improved UI */}
      {loading && (
        <div style={{ 
          padding: '16px 20px', 
          background: 'rgba(123, 97, 255, 0.1)', 
          borderRadius: '12px', 
          marginBottom: '20px',
          textAlign: 'center',
          color: '#c9c4c5',
          border: '1px solid rgba(123, 97, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px'
        }}>
          <svg 
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            style={{ 
              animation: 'spin 1s linear infinite',
              transformOrigin: 'center'
            }}
          >
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round"/>
          </svg>
          <span style={{ fontWeight: 500 }}>Đang tải dữ liệu...</span>
        </div>
      )}

      {/* Header with actions */}
      <MovieFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterGenre={filterGenre}
        setFilterGenre={setFilterGenre}
        enums={enums}
        formatGenre={formatGenre}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        formatStatus={formatStatus}
        viewMode={viewMode}
        setViewMode={setViewMode}
        handleAddMovie={handleAddMovie}
      />

      {/* Movies count */}
      <div className="movie-management__info">
        <span className="movie-count">Tìm thấy {filteredMovies.length} phim</span>
      </div>

      {/* Movies list */}
      <MovieList
        viewMode={viewMode}
        currentMovies={currentMovies}
        handleEditMovie={handleEditMovie}
        setDeleteConfirm={setDeleteConfirm}
        getStatusColor={getStatusColor}
        formatStatus={formatStatus}
        formatGenre={formatGenre}
      />

      {/* Pagination */}
      <MoviePagination
        filteredMovies={filteredMovies}
        totalPages={totalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      {/* Empty state - Improved UI */}
      {!loading && filteredMovies.length === 0 && (
        <div className="movie-empty" style={{
          padding: '60px 20px',
          textAlign: 'center',
          color: '#c9c4c5'
        }}>
          <svg 
            width="80" 
            height="80" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.5"
            style={{ 
              marginBottom: '20px',
              opacity: 0.5,
              color: '#7b61ff'
            }}
          >
            <rect x="2" y="4" width="20" height="16" rx="2"/>
            <path d="M7 4v16M17 4v16M2 8h20M2 12h20M2 16h20"/>
          </svg>
          <p style={{ 
            fontSize: '16px', 
            fontWeight: 500, 
            marginBottom: '8px',
            color: '#e6e1e2'
          }}>
            {searchTerm || filterGenre || filterStatus 
              ? 'Không tìm thấy phim nào phù hợp với bộ lọc' 
              : 'Chưa có phim nào trong hệ thống'}
          </p>
          {!searchTerm && !filterGenre && !filterStatus && (
            <button 
              className="btn btn--primary" 
              onClick={handleAddMovie}
              style={{ marginTop: '16px' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Thêm phim đầu tiên
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Movie Modal */}
      <MovieFormModal
        showModal={showModal}
        setShowModal={setShowModal}
        setPosterPreview={setPosterPreview}
        editingMovie={editingMovie}
        error={error}
        setError={setError}
        notification={notification}
        setNotification={setNotification}
        enumsLoading={enumsLoading}
        validationErrors={validationErrors}
        formData={formData}
        setFormData={setFormData}
        setValidationErrors={setValidationErrors}
        enums={enums}
        formatGenre={formatGenre}
        handlePosterUpload={handlePosterUpload}
        handleRemovePoster={handleRemovePoster}
        handleSaveMovie={handleSaveMovie}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => handleDeleteMovie(deleteConfirm?.movieId)}
        title={deleteConfirm?.title}
        message={deleteConfirm ? `Bạn có chắc chắn muốn xóa phim "${deleteConfirm.title}"?` : ''}
        confirmText="Xóa phim"
        isDeleting={loading}
      />
    </div>
    </>
  );
}

export default MovieManagement;

