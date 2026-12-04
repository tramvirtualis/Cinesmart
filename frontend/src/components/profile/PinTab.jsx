import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { walletPinService } from '../../services/walletService';

export default function PinTab() {
  const navigate = useNavigate();
  const [pinForm, setPinForm] = useState({ currentPin: '', newPin: '', confirmPin: '' });
  const [hasPin, setHasPin] = useState(null);
  const [loadingPinCheck, setLoadingPinCheck] = useState(false);
  const [pinMessage, setPinMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadPinStatus = async () => {
      setLoadingPinCheck(true);
      try {
        const status = await walletPinService.getPinStatus();
        setHasPin(status.hasPin);
        if (status.locked) {
          setPinMessage({
            type: 'error',
            text: 'Mã PIN của bạn đang bị khóa do nhập sai quá nhiều lần. Vui lòng thử lại sau.',
          });
        }
      } catch (error) {
        console.error('Error checking PIN status:', error);
        setHasPin(false);
      } finally {
        setLoadingPinCheck(false);
      }
    };
    loadPinStatus();
  }, []);

  // Handle PIN submit
  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinMessage({ type: '', text: '' });

    // Validate PIN format (6 digits)
    const pinRegex = /^\d{6}$/;

    try {
      if (hasPin === true) {
        // Update PIN
        if (!pinForm.currentPin || !pinForm.newPin || !pinForm.confirmPin) {
          setPinMessage({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin' });
          return;
        }
        if (!pinRegex.test(pinForm.currentPin) || !pinRegex.test(pinForm.newPin)) {
          setPinMessage({ type: 'error', text: 'Mã PIN phải là 6 chữ số' });
          return;
        }
        if (pinForm.newPin !== pinForm.confirmPin) {
          setPinMessage({ type: 'error', text: 'Mã PIN mới và xác nhận không khớp' });
          return;
        }
        if (pinForm.currentPin === pinForm.newPin) {
          setPinMessage({ type: 'error', text: 'Mã PIN mới phải khác mã PIN cũ' });
          return;
        }

        await walletPinService.updatePin({
          currentPin: pinForm.currentPin,
          newPin: pinForm.newPin,
          confirmPin: pinForm.confirmPin
        });

        setPinMessage({ type: 'success', text: 'Đổi mã PIN thành công!' });
        setPinForm({ currentPin: '', newPin: '', confirmPin: '' });
      } else {
        // Create PIN
        if (!pinForm.newPin || !pinForm.confirmPin) {
          setPinMessage({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin' });
          return;
        }
        if (!pinRegex.test(pinForm.newPin)) {
          setPinMessage({ type: 'error', text: 'Mã PIN phải là 6 chữ số' });
          return;
        }
        if (pinForm.newPin !== pinForm.confirmPin) {
          setPinMessage({ type: 'error', text: 'Mã PIN và xác nhận không khớp' });
          return;
        }

        await walletPinService.createPin({
          pin: pinForm.newPin,
          confirmPin: pinForm.confirmPin
        });

        setPinMessage({ type: 'success', text: 'Tạo mã PIN thành công!' });
        setPinForm({ currentPin: '', newPin: '', confirmPin: '' });
        setHasPin(true);
      }
    } catch (error) {
      setPinMessage({ type: 'error', text: error.message || 'Có lỗi xảy ra' });
    }
  };

  return (
    <div>
      <div className="profile-section">
        <h2 className="profile-section__title">Cài đặt mã PIN</h2>
        <p className="text-[#c9c4c5] mb-6">
          Mã PIN giúp bảo vệ ví Cinesmart của bạn. Sử dụng mã PIN 6 chữ số để xác thực các giao dịch quan trọng.
        </p>

        {loadingPinCheck ? (
          <div className="text-center py-[60px] px-5 text-[#c9c4c5]">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#ffd159] mb-5"></div>
            <p className="text-base m-0">Đang kiểm tra trạng thái PIN...</p>
          </div>
        ) : hasPin === null ? (
          <div className="text-center py-[60px] px-5 text-[#c9c4c5]">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#ffd159] mb-5"></div>
            <p className="text-base m-0">Đang kiểm tra trạng thái PIN...</p>
          </div>
        ) : (
          <div className="max-w-md mx-auto">
            {hasPin === false && (
              <div className="mb-6 p-4 bg-gradient-to-r from-[#ffd159]/10 to-[#ffd159]/5 border border-[#ffd159]/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-[#ffd159] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-[#ffd159] font-semibold mb-1">Bạn chưa có mã PIN</p>
                    <p className="text-[#c9c4c5] text-sm">
                      Tạo mã PIN để bảo vệ ví Cinesmart của bạn. Mã PIN gồm 6 chữ số.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handlePinSubmit} className="space-y-6">
              {pinMessage.text && (
                <div className={`p-4 rounded-lg font-semibold ${
                  pinMessage.type === 'success' 
                    ? 'bg-green-500/20 border border-green-500/50 text-green-400' 
                    : 'bg-red-500/20 border border-red-500/50 text-red-400'
                }`}>
                  {pinMessage.text}
                </div>
              )}

              {hasPin === true && (
                <div>
                  <label className="block text-sm font-semibold text-[#c9c4c5] mb-2">
                    Mã PIN hiện tại
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinForm.currentPin}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPinForm({ ...pinForm, currentPin: value });
                    }}
                    className="w-full px-4 py-3 bg-[#2d2627] border border-[#4a3f41] rounded-lg text-white placeholder-[#6b6264] focus:outline-none focus:border-[#e83b41] transition-colors text-center text-2xl tracking-widest"
                    placeholder="000000"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#c9c4c5] mb-2">
                  {hasPin === true ? 'Mã PIN mới' : 'Mã PIN'} <span className="text-[#6b6264] text-xs">(6 chữ số)</span>
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinForm.newPin}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setPinForm({ ...pinForm, newPin: value });
                  }}
                  className="w-full px-4 py-3 bg-[#2d2627] border border-[#4a3f41] rounded-lg text-white placeholder-[#6b6264] focus:outline-none focus:border-[#e83b41] transition-colors text-center text-2xl tracking-widest"
                  placeholder="000000"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#c9c4c5] mb-2">
                  Xác nhận {hasPin === true ? 'mã PIN mới' : 'mã PIN'}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinForm.confirmPin}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setPinForm({ ...pinForm, confirmPin: value });
                  }}
                  className="w-full px-4 py-3 bg-[#2d2627] border border-[#4a3f41] rounded-lg text-white placeholder-[#6b6264] focus:outline-none focus:border-[#e83b41] transition-colors text-center text-2xl tracking-widest"
                  placeholder="000000"
                  required
                />
              </div>

              <div className="flex flex-col items-center gap-4 pt-4">
                <button
                  type="submit"
                  className="btn btn--primary"
                  style={{ 
                    minWidth: '220px',
                    padding: '14px 32px',
                    textAlign: 'center',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  {hasPin === true ? 'Đổi mã PIN' : 'Tạo mã PIN'}
                </button>

                {hasPin === true && (
                  <button
                    type="button"
                    onClick={() => navigate('/forgot-pin')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#c9c4c5',
                      fontSize: '13px',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      padding: '8px'
                    }}
                  >
                    Quên mã PIN?
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
