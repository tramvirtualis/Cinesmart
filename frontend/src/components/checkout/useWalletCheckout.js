import { paymentService } from '../../services/paymentService.js';
import { walletService, walletPinService } from '../../services/walletService.js';

export default function useWalletCheckout({ setLoadingWallet, setWalletBalance, setCheckingPin, setHasPin, setPinError, setVerifiedPin, setShowPinModal, verifiedPin, bookingData, getTotalAmount, selectedVoucher, cartData, isRedirectingToPayment, navigate, showAlert, setIsSubmitting }) {
  const loadWalletBalance = async () => {
    setLoadingWallet(true);
    try {
      const wallet = await walletService.getWallet();
      setWalletBalance(wallet.balance);
    } catch (error) {
      console.error('Error loading wallet balance:', error);
      setWalletBalance(null);
    } finally {
      setLoadingWallet(false);
    }
  };

  const checkPinStatus = async () => {
    setCheckingPin(true);
    try {
      const status = await walletPinService.getPinStatus();
      setHasPin(status.hasPin);
      if (status.locked) {
        setPinError('Mã PIN của bạn đang bị khóa. Vui lòng thử lại sau.');
      }
    } catch (error) {
      console.error('Error checking PIN status:', error);
      setHasPin(false);
    } finally {
      setCheckingPin(false);
    }
  };

  const handleVerifyPin = async (pin) => {
    if (!pin || pin.length !== 6) {
      setPinError('Mã PIN phải có đúng 6 chữ số');
      return;
    }

    setPinError('');

    // Lưu PIN vào biến local
    const pinToSend = pin.trim();

    // Update state
    setVerifiedPin(pinToSend);
    setShowPinModal(false);

    // Tiếp tục xử lý thanh toán với PIN đã nhập (truyền trực tiếp để tránh vấn đề async state)
    try {
      await processWalletPayment(pinToSend);
    } catch (error) {
      console.error('Error in processWalletPayment:', error);
      // Nếu thanh toán thất bại do PIN sai, parse error message từ backend để lấy số lần thử còn lại
      const errorMessage = error.message || error.response?.data?.message || 'Mã PIN không đúng. Vui lòng thử lại.';

      // Parse error message từ backend để lấy số lần thử còn lại
      // Backend trả về: "Mã PIN không đúng. Còn X lần thử."
      const remainingAttemptsMatch = errorMessage.match(/Còn (\d+) lần thử/);
      if (remainingAttemptsMatch) {
        // Dùng error message từ backend (đã có số lần thử còn lại chính xác)
        setPinError(errorMessage);
      } else {
        // Nếu không parse được, reload PIN status để lấy số lần thử còn lại
        // Thêm delay nhỏ để đảm bảo backend đã commit transaction
        await new Promise(resolve => setTimeout(resolve, 300));

        try {
          const pinStatus = await walletPinService.getPinStatus();
          if (pinStatus.locked) {
            setPinError('Mã PIN của bạn đang bị khóa. Vui lòng thử lại sau.');
          } else if (pinStatus.failedAttempts !== undefined && pinStatus.failedAttempts !== null) {
            // Tính số lần thử còn lại từ status
            const MAX_ATTEMPTS = 5; // Số lần thử tối đa
            const remainingAttempts = MAX_ATTEMPTS - pinStatus.failedAttempts;

            if (remainingAttempts > 0) {
              setPinError(`Mã PIN không đúng. Còn ${remainingAttempts} lần thử.`);
            } else {
              setPinError('Mã PIN không đúng. Còn 0 lần thử.');
            }
          } else {
            // Nếu không có thông tin từ status, dùng error message từ backend
            setPinError(errorMessage);
          }
        } catch (statusError) {
          // Nếu không load được status, dùng error message từ backend
          console.error('Error loading PIN status:', statusError);
          setPinError(errorMessage);
        }
      }

      setVerifiedPin(null);
      setShowPinModal(true);
    }
  };

  const processWalletPayment = async (pin = null) => {
    // Sử dụng pin được truyền vào hoặc verifiedPin từ state
    const pinToUse = pin || verifiedPin;

    if (!pinToUse || pinToUse.trim().length !== 6) {
      throw new Error('Vui lòng nhập mã PIN (6 chữ số)');
    }

    try {
      const hasValidBooking = bookingData &&
        bookingData.showtimeId &&
        bookingData.seats &&
        Array.isArray(bookingData.seats) &&
        bookingData.seats.length > 0;

      const payload = {
        amount: getTotalAmount(),
        voucherId: selectedVoucher?.voucherId || null,
        voucherCode: selectedVoucher?.code || null,
        orderDescription: 'Thanh toán đơn hàng tại Cinesmart',
        showtimeId: hasValidBooking ? bookingData.showtimeId : null,
        seatIds: hasValidBooking ? bookingData.seats : [],
        cinemaComplexId: !hasValidBooking && cartData?.cinema?.complexId ? cartData.cinema.complexId : null,
        foodCombos: cartData?.items?.map(item => ({
          foodComboId: item.id?.replace('fc_', '') || item.foodComboId,
          quantity: item.quantity || 1
        })) || [],
        pin: pinToUse // Gửi PIN để backend xác thực
      };

      const response = await paymentService.createWalletPayment(payload);

      if (response.success && response.data) {
        // Set flag to prevent seat release
        isRedirectingToPayment.current = true;
        // Xóa dữ liệu checkout
        localStorage.removeItem('checkoutCart');
        localStorage.removeItem('pendingBooking');
        // Clear verified PIN sau khi thanh toán thành công
        setVerifiedPin(null);
        // Redirect đến trang thành công
        navigate(`/payment/success?orderId=${response.data.orderId}&status=PAID&paymentMethod=WALLET`);
        return;
        } else {
          const errorMessage = response.message || 'Không thể thanh toán bằng ví Cinesmart. Vui lòng thử lại.';
          console.error('Wallet payment failed - Full response:', response);
          console.error('Wallet payment failed - Error message:', errorMessage);

          // Nếu lỗi liên quan đến PIN, parse error message từ backend để lấy số lần thử còn lại
          if (errorMessage.includes('PIN') || errorMessage.includes('pin') || errorMessage.includes('mã PIN')) {
            // Parse error message từ backend để lấy số lần thử còn lại
            // Backend trả về: "Mã PIN không đúng. Còn X lần thử."
            const remainingAttemptsMatch = errorMessage.match(/Còn (\d+) lần thử/);

            if (remainingAttemptsMatch) {
              // Dùng error message từ backend (đã có số lần thử còn lại chính xác)
              setPinError(errorMessage);
            } else {
              // Nếu không parse được, reload PIN status để lấy số lần thử còn lại
              // Thêm delay nhỏ để đảm bảo backend đã commit transaction
              await new Promise(resolve => setTimeout(resolve, 500));

              try {
                const pinStatus = await walletPinService.getPinStatus();

                if (pinStatus.locked) {
                  setPinError('Mã PIN của bạn đang bị khóa. Vui lòng thử lại sau.');
                } else if (pinStatus.failedAttempts !== undefined && pinStatus.failedAttempts !== null) {
                  // Tính số lần thử còn lại từ status
                  const MAX_ATTEMPTS = 5; // Số lần thử tối đa
                  const remainingAttempts = MAX_ATTEMPTS - pinStatus.failedAttempts;

                  if (remainingAttempts > 0) {
                    setPinError(`Mã PIN không đúng. Còn ${remainingAttempts} lần thử.`);
                  } else {
                    setPinError('Mã PIN không đúng. Còn 0 lần thử.');
                  }
                } else {
                  // Nếu không có thông tin từ status, dùng error message từ backend
                  setPinError(errorMessage);
                }
              } catch (statusError) {
                // Nếu không load được status, dùng error message từ backend
                console.error('Error loading PIN status:', statusError);
                setPinError(errorMessage);
              }
            }
            setVerifiedPin(null);
            setShowPinModal(true);
          } else {
            showAlert('Lỗi', errorMessage);
          }
          // Re-enable button
          const submitButton = document.querySelector('button[type="submit"]');
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.style.opacity = '1';
            submitButton.style.cursor = 'pointer';
          }
          setIsSubmitting(false);
          throw new Error(errorMessage);
        }
      } catch (error) {
        console.error('Error creating wallet payment:', error);
        const errorMessage = error.message || error.response?.data?.message || 'Có lỗi xảy ra khi thanh toán bằng ví Cinesmart. Vui lòng thử lại.';
        // Nếu lỗi liên quan đến PIN, reload PIN status để lấy số lần thử còn lại chính xác
        if (errorMessage.includes('PIN') || errorMessage.includes('pin') || errorMessage.includes('mã PIN')) {
          // Parse error message từ backend để lấy số lần thử còn lại
          // Backend trả về: "Mã PIN không đúng. Còn X lần thử."
          const remainingAttemptsMatch = errorMessage.match(/Còn (\d+) lần thử/);

          if (remainingAttemptsMatch) {
            // Dùng error message từ backend (đã có số lần thử còn lại chính xác)
            setPinError(errorMessage);
          } else {
            // Nếu không parse được, reload PIN status để lấy số lần thử còn lại
            // Thêm delay nhỏ để đảm bảo backend đã commit transaction
            await new Promise(resolve => setTimeout(resolve, 500));

            try {
              const pinStatus = await walletPinService.getPinStatus();

              if (pinStatus.locked) {
                setPinError('Mã PIN của bạn đang bị khóa. Vui lòng thử lại sau.');
              } else if (pinStatus.failedAttempts !== undefined && pinStatus.failedAttempts !== null) {
                // Tính số lần thử còn lại từ status (luôn tính, kể cả khi failedAttempts = 0)
                const MAX_ATTEMPTS = 5; // Số lần thử tối đa
                const remainingAttempts = MAX_ATTEMPTS - pinStatus.failedAttempts;

                if (remainingAttempts > 0) {
                  setPinError(`Mã PIN không đúng. Còn ${remainingAttempts} lần thử.`);
                } else {
                  setPinError('Mã PIN không đúng. Còn 0 lần thử.');
                }
              } else {
                  // Nếu không có thông tin từ status, dùng error message từ backend
                  setPinError(errorMessage);
              }
            } catch (statusError) {
              // Nếu không load được status, dùng error message từ backend
              console.error('Error loading PIN status:', statusError);
              setPinError(errorMessage);
            }
          }
          setVerifiedPin(null);
          setShowPinModal(true);
        } else {
            showAlert('Lỗi', errorMessage);
        }
        // Re-enable button
        const submitButton = document.querySelector('button[type="submit"]');
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.style.opacity = '1';
          submitButton.style.cursor = 'pointer';
        }
        setIsSubmitting(false);
        throw error;
      }
  };


  return {
    loadWalletBalance,
    checkPinStatus,
    handleVerifyPin,
  };
}
