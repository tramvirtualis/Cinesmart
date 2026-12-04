import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate, useNavigationType } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import AgeConfirmationModal from '../components/AgeConfirmationModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import showtimeService from '../services/showtimeService';
import Seat360Modal from '../features/seat360/components/Seat360Modal';
import BookingSelectStep from '../components/booking/BookingSelectStep.jsx';
import BookingSeatStep from '../components/booking/BookingSeatStep.jsx';
import BookingConfirmStep from '../components/booking/BookingConfirmStep.jsx';
import useSeatSelection from '../components/booking/useSeatSelection.jsx';
import useBookingPricing from '../components/booking/useBookingPricing';
import useSeatRealtime from '../components/booking/useSeatRealtime';
import useBookingData from '../components/booking/useBookingData';
import useRoomLoader from '../components/booking/useRoomLoader';
import { generateSeats, movies, cinemas, showtimes, prices, bookedSeats } from '../components/booking/bookingSampleData';

export default function BookTicket() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const navType = useNavigationType();
  
  // Check if user is blocked
  const [isUserBlocked] = useState(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      // Only block if status is explicitly false
      const blocked = storedUser.status === false;
      return blocked;
    } catch (e) {
      console.error('[BookTicket] Error checking user status:', e);
      return false;
    }
  });
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  
  useEffect(() => {
    if (isUserBlocked) {
      setShowBlockedModal(true);
    }
  }, [isUserBlocked]);

  // Force reload on back navigation to ensure fresh state
  // Use sessionStorage with timeout to handle Strict Mode and prevent infinite loops
  useEffect(() => {
    if (navType === 'POP') {
      const justReloaded = sessionStorage.getItem('just_reloaded');

      if (justReloaded) {
        // We just reloaded. Clear the flag after a short delay to handle Strict Mode double-mount
        const timer = setTimeout(() => {
          sessionStorage.removeItem('just_reloaded');
        }, 1000);
        return () => clearTimeout(timer);
      } else {
        sessionStorage.setItem('just_reloaded', 'true');
        window.location.reload();
      }
    } else {
      // If not POP, ensure flag is clear
      sessionStorage.removeItem('just_reloaded');
    }
  }, [navType]);

  // Read parameters from URL
  const movieIdFromUrl = searchParams.get('movieId');
  const cinemaIdFromUrl = searchParams.get('cinemaId');
  const showtimeFromUrl = searchParams.get('showtime');
  const dateFromUrl = searchParams.get('date');
  const cinemaNameFromUrl = searchParams.get('cinemaName');
  const showtimeIdFromUrl = searchParams.get('showtimeId'); // Get showtimeId directly

  const [selectedMovie, setSelectedMovie] = useState(movieIdFromUrl || '');
  const [selectedCinema, setSelectedCinema] = useState(cinemaIdFromUrl || '');
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [customerInfo] = useState({
    name: 'Nguyễn Văn A',
    phone: '0909000001',
    email: 'nguyenvana@example.com'
  });
  const [paymentMethod, setPaymentMethod] = useState('vnpay');
  const [step, setStep] = useState((movieIdFromUrl && cinemaIdFromUrl && showtimeFromUrl) || showtimeIdFromUrl ? 2 : 1); // Start at step 2 if params exist or showtimeId is provided
  const [showAgeConfirmModal, setShowAgeConfirmModal] = useState(false);
  const [pendingShowtime, setPendingShowtime] = useState(null);
  const [roomData, setRoomData] = useState(null); // Room data from database
  const [bookedSeatIds, setBookedSeatIds] = useState(new Set()); // Booked seat IDs from database
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [movieData, setMovieData] = useState(null); // Movie data from database
  const [cinemaData, setCinemaData] = useState(null); // Cinema data from database
  const [pricesData, setPricesData] = useState([]); // Prices from database

  const [temporarilySelectedSeats, setTemporarilySelectedSeats] = useState(new Set()); // Seats selected by other users
  const websocketSubscribedRef = useRef(false);
  const selectedSeatsRef = useRef([]); // Keep latest selectedSeats for WebSocket callback
  const isNavigatingToCheckoutRef = useRef(false); // Track nếu đang navigate đến checkout
  const {
    loadingShowtime,
    showtimeError,
  } = useBookingData({ movieIdFromUrl, selectedMovie, setMovieData, cinemaIdFromUrl, selectedCinema, setCinemaData, setPricesData, setSelectedMovie, setSelectedCinema, showtimeFromUrl, setStep, showtimeIdFromUrl, selectedShowtime, setSelectedShowtime, dateFromUrl });
  // Get available showtimes for selected movie and cinema
  const availableShowtimes = useMemo(() => {
    if (!selectedMovie || !selectedCinema) return [];
    const cinema = cinemas.find(c => c.complexId === Number(selectedCinema));
    if (!cinema) return [];

    return showtimes.filter(st =>
      st.movieId === Number(selectedMovie) &&
      cinema.rooms.some(r => r.roomId === st.roomId)
    );
  }, [selectedMovie, selectedCinema]);

  const [roomError, setRoomError] = useState(null);

  useRoomLoader({ selectedShowtime, setLoadingRoom, setRoomError, generateSeats, setRoomData, setBookedSeatIds, setTemporarilySelectedSeats, selectedSeatsRef });
  useSeatRealtime({ selectedSeatsRef, selectedSeats, setTemporarilySelectedSeats, selectedShowtime, setSelectedSeats, websocketSubscribedRef, isNavigatingToCheckoutRef });
  const {
    selectedRoom,
    bookedSeatsForShowtime,
    totalPrice,
    baseTotalPrice,
    formatPrice,
  } = useBookingPricing({ roomData, selectedShowtime, cinemas, bookedSeatIds, bookedSeats, selectedSeats, pricesData });
  const {
    getSeatColor,
    handleSeatClick,
    renderSeatLayout,
  } = useSeatSelection({ isUserBlocked, setShowBlockedModal, bookedSeatsForShowtime, temporarilySelectedSeats, selectedSeats, setSelectedSeats, selectedShowtime, setTemporarilySelectedSeats, selectedRoom });
  const handleConfirm = () => {
    if (selectedSeats.length === 0) {
      alert('Vui lòng chọn ít nhất một ghế');
      return;
    }
    alert('Đặt vé thành công!');
    // Here you would save to database
    navigate('/orders');
  };

  // If user is blocked, only show modal
  if (isUserBlocked) {
    return (
      <div className="min-h-screen cinema-mood">
        <Header />
        <ConfirmModal
          isOpen={showBlockedModal}
          onClose={() => {
            setShowBlockedModal(false);
            navigate('/');
          }}
          onConfirm={() => {
            setShowBlockedModal(false);
            navigate('/');
          }}
          title="Tài khoản bị chặn"
          message="Tài khoản của bạn đã bị chặn. Bạn không thể đặt vé. Vui lòng liên hệ quản trị viên để được hỗ trợ."
          confirmText="Đã hiểu"
          type="alert"
          confirmButtonStyle="primary"
        />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen cinema-mood">
      <Header />

      <main className="main">
        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ffd159' }}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                <path d="M8 7h8M8 11h8M8 15h4" />
              </svg>
              <h1 className="section__title" style={{ fontSize: 'clamp(28px, 4vw, 36px)', margin: 0, fontWeight: 800, letterSpacing: '-0.02em', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
                Đặt vé phim
              </h1>
            </div>

            {/* Step 1: Select Movie, Cinema, Showtime */}
            <BookingSelectStep
              step={step}
              selectedMovie={selectedMovie}
              setSelectedMovie={setSelectedMovie}
              setSelectedCinema={setSelectedCinema}
              setSelectedShowtime={setSelectedShowtime}
              movies={movies}
              selectedCinema={selectedCinema}
              cinemas={cinemas}
              availableShowtimes={availableShowtimes}
              selectedShowtime={selectedShowtime}
              setPendingShowtime={setPendingShowtime}
              setShowAgeConfirmModal={setShowAgeConfirmModal}
            />

            {/* Step 2: Select Seats */}
            <BookingSeatStep
              step={step}
              loadingShowtime={loadingShowtime}
              showtimeError={showtimeError}
              navigate={navigate}
              selectedShowtime={selectedShowtime}
              loadingRoom={loadingRoom}
              roomError={roomError}
              selectedRoom={selectedRoom}
              movieData={movieData}
              cinemaData={cinemaData}
              dateFromUrl={dateFromUrl}
              showtimeFromUrl={showtimeFromUrl}
              renderSeatLayout={renderSeatLayout}
              selectedSeats={selectedSeats}
              pricesData={pricesData}
              formatPrice={formatPrice}
              totalPrice={totalPrice}
              isUserBlocked={isUserBlocked}
              setShowBlockedModal={setShowBlockedModal}
              selectedMovie={selectedMovie}
              movieIdFromUrl={movieIdFromUrl}
              selectedCinema={selectedCinema}
              cinemaIdFromUrl={cinemaIdFromUrl}
              cinemaNameFromUrl={cinemaNameFromUrl}
              baseTotalPrice={baseTotalPrice}
              isNavigatingToCheckoutRef={isNavigatingToCheckoutRef}
            />

            {/* Step 3: Confirm & Payment */}
            <BookingConfirmStep
              step={step}
              setStep={setStep}
              movieData={movieData}
              cinemaData={cinemaData}
              selectedRoom={selectedRoom}
              selectedShowtime={selectedShowtime}
              selectedSeats={selectedSeats}
              prices={prices}
              formatPrice={formatPrice}
              customerInfo={customerInfo}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              totalPrice={totalPrice}
              handleConfirm={handleConfirm}
            />
          </div>
        </section>
      </main>

      {/* Age Confirmation Modal */}
      <AgeConfirmationModal
        isOpen={showAgeConfirmModal}
        onClose={() => {
          setShowAgeConfirmModal(false);
          setPendingShowtime(null);
        }}
        onConfirm={async () => {
          if (!pendingShowtime) {
            return;
          }

          // Load full showtime data from API to get basePrice and adjustedPrice
          try {
            const showtimeResult = await showtimeService.getShowtimeById(Number(pendingShowtime.showtimeId));
            if (showtimeResult.success && showtimeResult.data) {
              const st = showtimeResult.data;
              const fullShowtime = {
                showtimeId: st.showtimeId,
                movieId: st.movieId || selectedMovie,
                roomId: st.cinemaRoomId,
                startTime: st.startTime,
                endTime: st.endTime,
                basePrice: st.basePrice,
                adjustedPrice: st.adjustedPrice
              };
              setSelectedShowtime(fullShowtime);
            } else {
              // Fallback: use pendingShowtime as is
              setSelectedShowtime(pendingShowtime);
            }
          } catch (error) {
            console.error('Error loading full showtime data:', error);
            // Fallback: use pendingShowtime as is
            setSelectedShowtime(pendingShowtime);
          }

          setSelectedSeats([]);
          setStep(2);
          setShowAgeConfirmModal(false);
          setPendingShowtime(null);
        }}
        movieTitle={movieData?.title}
        ageRating={movieData?.ageRating}
      />

      <ConfirmModal
        isOpen={showBlockedModal}
        onClose={() => {
          setShowBlockedModal(false);
          navigate('/');
        }}
        onConfirm={() => {
          setShowBlockedModal(false);
          navigate('/');
        }}
        title="Tài khoản bị chặn"
        message="Tài khoản của bạn đã bị chặn. Bạn không thể đặt vé. Vui lòng liên hệ quản trị viên để được hỗ trợ."
        confirmText="Đã hiểu"
        type="alert"
        confirmButtonStyle="primary"
      />

      <Seat360Modal
        room={selectedRoom}
        selectedSeats={selectedSeats}
        bookedSeats={bookedSeatsForShowtime}
        temporarilySelectedSeats={temporarilySelectedSeats}
        onSeatClick={handleSeatClick}
        getSeatColor={getSeatColor}
        cinemaName={cinemaData?.name}
      />

      <Footer />
    </div>
  );
}

