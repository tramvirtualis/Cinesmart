import { paymentService } from '../../services/paymentService.js';

export default function useCheckoutSubmit({ setShowBlockedModal, isSubmitting, getTotalAmount, setConfirmModal, paymentMethod, walletBalance, formatPrice, setIsSubmitting, bookingData, cartData, selectedVoucher, isRedirectingToPayment, showAlert, checkingPin, hasPin, navigate, setShowPinModal, checkPinStatus }) {
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if user is blocked
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (storedUser.status === false) {
      setShowBlockedModal(true);
      return;
    }
    e.stopPropagation();

    // Prevent double submission - disable button ngay lập tức
    if (isSubmitting) {
      return;
    }

    const totalAmount = getTotalAmount();

    if (totalAmount <= 0) {
      setConfirmModal({
        isOpen: true,
        title: 'Lỗi',
        message: 'Số tiền thanh toán không hợp lệ.',
        type: 'alert',
        onConfirm: null
      });
      return;
    }

    // Kiểm tra số dư ví nếu thanh toán bằng ví Cinesmart
    if (paymentMethod === 'WALLET') {
      if (walletBalance === null) {
        setConfirmModal({
          isOpen: true,
          title: 'Lỗi',
          message: 'Không thể tải số dư ví. Vui lòng thử lại.',
          type: 'alert',
          onConfirm: null
        });
        return;
      }
      if (walletBalance < totalAmount) {
        setConfirmModal({
          isOpen: true,
          title: 'Số dư không đủ',
          message: `Số dư ví Cinesmart không đủ. Số dư hiện tại: ${formatPrice(walletBalance)}. Vui lòng nạp thêm ${formatPrice(totalAmount - walletBalance)}.`,
          type: 'alert',
          onConfirm: null
        });
        return;
      }
    }

    // Set submitting state NGAY LẬP TỨC để lock button
    setIsSubmitting(true);

    // Disable button ngay lập tức
    const submitButton = document.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.style.opacity = '0.6';
      submitButton.style.cursor = 'not-allowed';
    }

    // Thanh toán qua ZaloPay
    if (paymentMethod === 'ZALOPAY') {
      try {
        const orderId = `ORDER-${Date.now()}`;
        const description = bookingData?.movieTitle
          ? `Vé xem phim: ${bookingData.movieTitle}`
          : 'Thanh toán vé xem phim';

        // Đảm bảo totalAmount là số nguyên
        const amount = Math.round(totalAmount);

        // Chuẩn bị booking info để gửi lên server
        // CHỈ gửi booking info nếu thực sự có đặt vé phim (có showtimeId và seats)
        const hasValidBooking = bookingData &&
          bookingData.showtimeId &&
          bookingData.seats &&
          Array.isArray(bookingData.seats) &&
          bookingData.seats.length > 0;


        // Tạo bookingInfo - CHỈ thêm showtimeId và seatIds nếu có đặt vé phim
        const bookingInfo = {};

        if (hasValidBooking) {
          // Có đặt vé phim -> gửi showtimeId và seatIds
          bookingInfo.showtimeId = bookingData.showtimeId;
          bookingInfo.seatIds = bookingData.seats;
        } else {
          // Chỉ có đồ ăn -> KHÔNG gửi showtimeId và seatIds
          // NHƯNG cần gửi cinemaComplexId để xác định rạp
          if (cartData?.cinema?.complexId) {
            bookingInfo.cinemaComplexId = cartData.cinema.complexId;
          } else {
            console.warn('Checkout - Food-only order but no cinemaComplexId found in cartData');
          }
        }

        // Luôn gửi foodCombos và voucherCode
        bookingInfo.foodCombos = cartData?.items?.map(item => ({
          foodComboId: item.id?.replace('fc_', '') || item.foodComboId,
          quantity: item.quantity || 1
        })) || [];
        bookingInfo.voucherCode = selectedVoucher?.code || null;

        const result = await paymentService.createZaloPayOrder(
          amount,
          description,
          orderId,
          bookingInfo
        );

        if (result.success && result.data?.payment_url) {
          // Set flag to prevent seat release
          isRedirectingToPayment.current = true;
          // Redirect đến ZaloPay payment page
          window.location.href = result.data.payment_url;
        } else {
          // Hiển thị lỗi chi tiết từ backend
          const errorMsg = result.error || result.message || 'Không thể tạo đơn hàng thanh toán';
          console.error('ZaloPay error:', result);

          // Nếu là duplicate order, hiển thị thông báo đặc biệt
          if (result.message && result.message.includes('đang được xử lý')) {
            alert('Đơn hàng đang được xử lý. Vui lòng đợi và không nhấn lại nút thanh toán.');
          } else {
            showAlert('Lỗi thanh toán ZaloPay', errorMsg);
          }
          setIsSubmitting(false);
        }
      } catch (error) {
        console.error('Error creating ZaloPay order:', error);
        showAlert('Lỗi', 'Có lỗi xảy ra khi tạo đơn hàng thanh toán');
        // Re-enable button
        const submitButton = document.querySelector('button[type="submit"]');
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.style.opacity = '1';
          submitButton.style.cursor = 'pointer';
        }
        setIsSubmitting(false);
      }
      return;
    }

    // Thanh toán qua MoMo
    if (paymentMethod === 'MOMO') {
      try {
        // Chỉ gửi showtimeId và seatIds nếu thực sự có đặt vé phim
        const hasValidBooking = bookingData &&
          bookingData.showtimeId &&
          bookingData.seats &&
          Array.isArray(bookingData.seats) &&
          bookingData.seats.length > 0;

        const payload = {
          amount: totalAmount,
          voucherId: selectedVoucher?.voucherId || null,
          voucherCode: selectedVoucher?.code || null,
          orderDescription: 'Thanh toán đơn hàng tại Cinesmart',
          // CHỈ gửi showtimeId và seatIds nếu có đặt vé phim
          showtimeId: hasValidBooking ? bookingData.showtimeId : null,
          seatIds: hasValidBooking ? bookingData.seats : [],
          // Nếu chỉ có đồ ăn, gửi cinemaComplexId để xác định rạp
          cinemaComplexId: !hasValidBooking && cartData?.cinema?.complexId ? cartData.cinema.complexId : null,
          foodCombos: cartData?.items?.map(item => ({
            foodComboId: item.id?.replace('fc_', '') || item.foodComboId,
            quantity: item.quantity || 1
          })) || []
        };

        const response = await paymentService.createMomoPayment(payload);
        if (response.success && response.data?.paymentUrl) {
          // Set flag to prevent seat release
          isRedirectingToPayment.current = true;
          // Redirect đến MoMo payment page - KHÔNG reset isSubmitting vì đang redirect
          window.location.href = response.data.paymentUrl;
          return; // Exit early để không reset state
        } else {
          // Nếu là duplicate order, hiển thị thông báo đặc biệt
          if (response.message && response.message.includes('đang được xử lý')) {
            alert('Đơn hàng đang được xử lý. Vui lòng đợi và không nhấn lại nút thanh toán.');
          } else {
            showAlert('Lỗi', response.message || 'Không thể khởi tạo thanh toán MoMo. Vui lòng thử lại.');
          }
          // Re-enable button
          const submitButton = document.querySelector('button[type="submit"]');
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.style.opacity = '1';
            submitButton.style.cursor = 'pointer';
          }
          setIsSubmitting(false);
        }
      } catch (error) {
        console.error('Error creating MoMo payment:', error);
        showAlert('Lỗi', error.message || 'Không thể khởi tạo thanh toán MoMo. Vui lòng thử lại.');
        // Re-enable button
        const submitButton = document.querySelector('button[type="submit"]');
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.style.opacity = '1';
          submitButton.style.cursor = 'pointer';
        }
        setIsSubmitting(false);
      }
      return;
    }

    // Thanh toán bằng ví Cinesmart
    if (paymentMethod === 'WALLET') {
      // Kiểm tra PIN status
      if (checkingPin) {
        setConfirmModal({
          isOpen: true,
          title: 'Đang xử lý',
          message: 'Đang kiểm tra trạng thái PIN. Vui lòng đợi...',
          type: 'alert',
          onConfirm: null
        });
        setIsSubmitting(false);
        return;
      }

      // Nếu chưa có PIN, yêu cầu tạo PIN trước
      if (hasPin === false) {
        setConfirmModal({
          isOpen: true,
          title: 'Chưa có mã PIN',
          message: 'Bạn chưa có mã PIN. Vui lòng tạo mã PIN trước khi thanh toán bằng ví Cinesmart.\n\nBạn có muốn chuyển đến trang cài đặt PIN không?',
          type: 'confirm',
          onConfirm: () => {
            navigate('/profile?tab=pin');
          }
        });
        setIsSubmitting(false);
        return;
      }

      // Nếu có PIN, hiển thị modal nhập PIN
      if (hasPin === true) {
        setShowPinModal(true);
        setIsSubmitting(false);
        return;
      }

      // Nếu chưa kiểm tra được PIN status, thử lại
      if (hasPin === null) {
        checkPinStatus();
        setIsSubmitting(false);
        return;
      }
    }

    // Các phương thức thanh toán khác (chưa tích hợp)
    showAlert('Thông báo', 'Chức năng thanh toán cho phương thức này chưa được hỗ trợ. Vui lòng chọn MoMo, ZaloPay hoặc Ví Cinesmart.');
  };


  return {
    handleSubmit,
  };
}
