import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import PinVerificationModal from '../components/PinVerificationModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { customerVoucherService } from '../services/customerVoucherService.js';
import { seatHoldService } from '../services/seatHoldService';
import CheckoutDetails from '../components/checkout/CheckoutDetails.jsx';
import CheckoutSummary from '../components/checkout/CheckoutSummary.jsx';
import useCheckoutPricing from '../components/checkout/useCheckoutPricing';
import useCheckoutSubmit from '../components/checkout/useCheckoutSubmit';
import useWalletCheckout from '../components/checkout/useWalletCheckout';

export default function Checkout() {
  const navigate = useNavigate();
  const [cartData, setCartData] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('MOMO');
  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const [availableVouchers, setAvailableVouchers] = useState([]);
  const [showVoucherList, setShowVoucherList] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // Prevent double submission
  const isRedirectingToPayment = useRef(false); // Track if redirecting to payment gateway
  const [walletBalance, setWalletBalance] = useState(null);
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinError, setPinError] = useState('');
  const [hasPin, setHasPin] = useState(null);
  const [checkingPin, setCheckingPin] = useState(false);
  const [verifiedPin, setVerifiedPin] = useState(null); // Lưu PIN đã xác thực để gửi lên server
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null, type: 'confirm' });

  const {
    getSubtotal,
    getDiscountAmount,
    getTotalAmount,
    getCashbackInfo,
    handleVoucherSelect,
  } = useCheckoutPricing({ cartData, bookingData, selectedVoucher, setSelectedVoucher });

  // Helper function để hiển thị alert/confirm modal
  const showAlert = (title, message) => {
    setConfirmModal({
      isOpen: true,
      title: title || 'Thông báo',
      message,
      type: 'alert',
      onConfirm: null
    });
  };

  useEffect(() => {
    const savedCart = localStorage.getItem('checkoutCart');
    const savedBooking = localStorage.getItem('pendingBooking');

    if (savedCart) {
      setCartData(JSON.parse(savedCart));
    }
    // Chỉ set bookingData nếu thực sự có booking (có showtimeId và seats)
    // Nếu chỉ có cart (đồ ăn) mà không có booking hợp lệ, thì không set bookingData
    if (savedBooking) {
      try {
        const booking = JSON.parse(savedBooking);
        // Kiểm tra nếu có showtimeId (từ bookingInfo mới) hoặc showtime.showtimeId (từ bookingInfo cũ)
        const showtimeId = booking.showtimeId || booking.showtime?.showtimeId;
        // Chỉ set nếu có showtimeId và seats (tức là có đặt vé phim)
        if (showtimeId && booking.seats && Array.isArray(booking.seats) && booking.seats.length > 0) {
          // Đảm bảo showtimeId được set nếu chưa có
          if (!booking.showtimeId && booking.showtime?.showtimeId) {
            booking.showtimeId = booking.showtime.showtimeId;
          }
          setBookingData(booking);
        } else {
          // Xóa pendingBooking nếu không hợp lệ (không có seats hoặc không có showtimeId)
          // Đây có thể là dữ liệu cũ từ lần đặt vé trước, cần xóa để tránh nhầm lẫn
          localStorage.removeItem('pendingBooking');
        }
      } catch {
        localStorage.removeItem('pendingBooking');
      }
    } else {
      // Không có savedBooking -> chỉ có đồ ăn, đảm bảo bookingData là null
      setBookingData(null);
    }

    // Load customer info from localStorage (saved when login)
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setCustomerInfo({
          name: user.name || '',
          phone: user.phone || '',
          email: user.email || ''
        });
      } catch (e) {
        console.error('Failed to parse user data:', e);
      }
    }

    // Load vouchers from database
    loadVouchersFromDatabase();

    // Load wallet balance
    loadWalletBalance();
    
    // Check PIN status
    checkPinStatus();

    // Redirect back if no cart and no booking
    if (!savedCart && !savedBooking) {
      navigate('/food-drinks');
    }
  }, [navigate]);

  // Cleanup effect: Release seats if leaving page without paying
  useEffect(() => {
    return () => {
      // If NOT redirecting to payment gateway AND we have booked seats
      if (!isRedirectingToPayment.current && bookingData?.seats && bookingData.showtimeId) {
        bookingData.seats.forEach(seatId => {
          seatHoldService.release(bookingData.showtimeId, seatId);
        });
      }
    };
  }, [bookingData]);

  const loadVouchersFromDatabase = async () => {
    setLoadingVouchers(true);
    try {
      const response = await customerVoucherService.getUserVouchers();
      if (response.success && response.data) {
        // Filter only active vouchers
        const activeVouchers = response.data.filter(v => {
          const now = new Date();
          const start = v.startDate ? new Date(v.startDate) : null;
          const end = v.expiryDate ? new Date(v.expiryDate + 'T23:59:59') : null;
          return (!start || now >= start) && (!end || now <= end);
        });
        setAvailableVouchers(activeVouchers);
      } else {
        setAvailableVouchers([]);
      }
    } catch (error) {
      console.error('Error loading vouchers:', error);
      setAvailableVouchers([]);
    } finally {
      setLoadingVouchers(false);
    }
  };

  const {
    loadWalletBalance,
    checkPinStatus,
    handleVerifyPin,
  } = useWalletCheckout({ setLoadingWallet, setWalletBalance, setCheckingPin, setHasPin, setPinError, setVerifiedPin, setShowPinModal, verifiedPin, bookingData, getTotalAmount, selectedVoucher, cartData, isRedirectingToPayment, navigate, showAlert, setIsSubmitting });
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const {
    handleSubmit,
  } = useCheckoutSubmit({ setShowBlockedModal, isSubmitting, getTotalAmount, setConfirmModal, paymentMethod, walletBalance, formatPrice, setIsSubmitting, bookingData, cartData, selectedVoucher, isRedirectingToPayment, showAlert, checkingPin, hasPin, navigate, setShowPinModal, checkPinStatus });
  if (!cartData && !bookingData) {
    return (
      <div className="min-h-screen cinema-mood">
        <Header />
        <main className="main">
          <section className="section">
            <div className="container">
              <div className="flex items-center justify-center py-20">
                <p className="text-[#c9c4c5]">Đang tải...</p>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen cinema-mood">
      <Header />

      <main className="main">
        <section className="section">
          <div className="container max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-8">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#ffd159]">
                <path d="M20 7h-4M4 7h4m0 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 0v12m6-12v12M4 7v12" />
              </svg>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                Thanh toán
              </h1>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Customer Info */}
              <CheckoutDetails
                customerInfo={customerInfo}
                selectedVoucher={selectedVoucher}
                availableVouchers={availableVouchers}
                setShowVoucherList={setShowVoucherList}
                showVoucherList={showVoucherList}
                setSelectedVoucher={setSelectedVoucher}
                loadingVouchers={loadingVouchers}
                getSubtotal={getSubtotal}
                handleVoucherSelect={handleVoucherSelect}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                walletBalance={walletBalance}
                loadingWallet={loadingWallet}
                getTotalAmount={getTotalAmount}
                formatPrice={formatPrice}
              />

              {/* Right Column - Order Summary */}
              <CheckoutSummary
                bookingData={bookingData}
                cartData={cartData}
                formatPrice={formatPrice}
                getSubtotal={getSubtotal}
                selectedVoucher={selectedVoucher}
                getDiscountAmount={getDiscountAmount}
                getTotalAmount={getTotalAmount}
                getCashbackInfo={getCashbackInfo}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
              />
            </div>
          </div>
        </section>
      </main>

      {/* PIN Verification Modal */}
      <PinVerificationModal
        isOpen={showPinModal}
        onClose={() => {
          setShowPinModal(false);
          setPinError('');
        }}
        onVerify={handleVerifyPin}
        error={pinError}
        loading={false}
      />

      {/* Confirm/Alert Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        confirmText={confirmModal.type === 'alert' ? 'Đã hiểu' : 'Xác nhận'}
      />

      <ConfirmModal
        isOpen={showBlockedModal}
        onClose={() => setShowBlockedModal(false)}
        onConfirm={() => setShowBlockedModal(false)}
        title="Tài khoản bị chặn"
        message="Tài khoản của bạn đã bị chặn. Bạn không thể thanh toán. Vui lòng liên hệ quản trị viên để được hỗ trợ."
        confirmText="Đã hiểu"
        type="alert"
        confirmButtonStyle="primary"
      />

      <Footer />
    </div>
  );
}
