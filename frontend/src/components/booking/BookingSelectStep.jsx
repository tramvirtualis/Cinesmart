export default function BookingSelectStep({
  step,
  selectedMovie,
  setSelectedMovie,
  setSelectedCinema,
  setSelectedShowtime,
  movies,
  selectedCinema,
  cinemas,
  availableShowtimes,
  selectedShowtime,
  setPendingShowtime,
  setShowAgeConfirmModal,
}) {
  return (
    <>
      {step === 1 && (
        <div className="book-ticket-step">
          <div className="book-ticket-form">
            <div className="book-ticket-form__group">
              <label>Chọn phim *</label>
              <select
                value={selectedMovie}
                onChange={(e) => {
                  setSelectedMovie(e.target.value);
                  setSelectedCinema('');
                  setSelectedShowtime(null);
                }}
                className="book-ticket-form__input"
              >
                <option value="">-- Chọn phim --</option>
                {movies.map(m => (
                  <option key={m.movieId} value={m.movieId}>{m.title}</option>
                ))}
              </select>
            </div>

            {selectedMovie && (
              <div className="book-ticket-form__group">
                <label>Chọn rạp *</label>
                <select
                  value={selectedCinema}
                  onChange={(e) => {
                    setSelectedCinema(e.target.value);
                    setSelectedShowtime(null);
                  }}
                  className="book-ticket-form__input"
                >
                  <option value="">-- Chọn rạp --</option>
                  {cinemas.map(c => (
                    <option key={c.complexId} value={c.complexId}>
                      {c.name} ({c.province})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedCinema && availableShowtimes.length > 0 && (
              <div className="book-ticket-form__group">
                <label>Chọn suất chiếu *</label>
                <div className="book-ticket-showtimes">
                  {availableShowtimes.map(st => {
                    const cinema = cinemas.find(c => c.complexId === Number(selectedCinema));
                    const room = cinema?.rooms.find(r => r.roomId === st.roomId);
                    return (
                      <button
                        key={st.showtimeId}
                        className={`book-ticket-showtime-btn ${selectedShowtime?.showtimeId === st.showtimeId ? 'book-ticket-showtime-btn--active' : ''}`}
                        onClick={() => {
                          setPendingShowtime(st);
                          setShowAgeConfirmModal(true);
                        }}
                      >
                        <div className="book-ticket-showtime-btn__time">
                          {new Date(st.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="book-ticket-showtime-btn__room">
                          {room?.roomName} • {room?.roomType}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
