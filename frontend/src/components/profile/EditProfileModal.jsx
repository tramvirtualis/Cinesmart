import { useState } from 'react';
import { updateCustomerProfile } from '../../services/customer.js';
import { PROVINCES } from './profileUtils';

export default function EditProfileModal({ userData, onClose, onSaved }) {
  const [editData, setEditData] = useState({
    name: userData.name || '',
    email: userData.email || '',
    phone: userData.phone || '',
    dob: userData.dob || '',
    addressDescription: userData.address?.description || '',
    addressProvince: userData.address?.province || '',
  });
  const [formMessage, setFormMessage] = useState({ type: '', text: '' });

  const showFormMessage = (type, text) => {
    setFormMessage({ type, text });
    // Scroll to top of modal content
    setTimeout(() => {
      const modalContent = document.querySelector('.movie-modal__content');
      if (modalContent) {
        modalContent.scrollTop = 0;
      }
    }, 0);
  };

  const handleSaveChanges = async () => {
    try {
      // Clear previous messages
      setFormMessage({ type: '', text: '' });

      // Validate: Tên không được để trống
      if (!editData.name.trim()) {
        showFormMessage('error', 'Vui lòng nhập họ và tên');
        return;
      }

      // Validate: Tuổi phải từ 13 trở lên
      if (editData.dob) {
        const birthDate = new Date(editData.dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }

        if (age < 13) {
          showFormMessage('error', 'Bạn phải từ 13 tuổi trở lên');
          return;
        }
      }

      const updatedUser = await updateCustomerProfile(userData.userId, {
        name: editData.name,
        email: editData.email,
        phone: editData.phone,
        dob: editData.dob,
        addressDescription: editData.addressDescription,
        addressProvince: editData.addressProvince,
      });

      const formatDate = (date) => {
        if (!date) return "";
        if (typeof date === 'string') return date;
        return date;
      };

      // Map response data correctly
      const updatedUserData = {
        userId: updatedUser.userId || userData.userId,
        name: updatedUser.name || editData.name || "",
        email: updatedUser.email || editData.email || "",
        phone: updatedUser.phone || editData.phone || "",
        dob: formatDate(updatedUser.dob) || editData.dob || "",
        joinDate: userData.joinDate || "",
        avatar: updatedUser.avatar || userData.avatar || null,
        address: {
          description: (updatedUser.address && updatedUser.address.description) 
            ? updatedUser.address.description 
            : (editData.addressDescription || ""),
          province: (updatedUser.address && updatedUser.address.province) 
            ? updatedUser.address.province 
            : (editData.addressProvince || ""),
        },
        totalBookings: userData.totalBookings || 0,
        totalSpent: userData.totalSpent || 0,
        favoriteMovies: userData.favoriteMovies || 0,
        tier: userData.tier,
        totalSpendLast12Months: userData.totalSpendLast12Months,
      };

      onSaved(updatedUserData);

      // Preserve JWT token and other important data when updating localStorage
      const currentUser = JSON.parse(localStorage.getItem('user')) || {};
      const updatedUserWithToken = {
        ...updatedUserData,
        // Preserve JWT token if it exists
        token: currentUser.token || undefined,
        // Preserve role if it exists
        role: currentUser.role || updatedUserData.role,
        // Preserve joinDate if it exists
        joinDate: currentUser.joinDate || updatedUserData.joinDate,
      };
      localStorage.setItem('user', JSON.stringify(updatedUserWithToken));

      // Dispatch event to update header
      window.dispatchEvent(new Event('userUpdated'));

      // Show success message but don't close form
      showFormMessage('success', 'Cập nhật thông tin thành công!');

      // Auto close after 3 seconds
      setTimeout(onClose, 3000);
    } catch (err) {
      console.error('Lỗi cập nhật profile:', err);
      let errorMessage = err.response?.data?.message || err.message || 'Có lỗi xảy ra khi cập nhật thông tin';

      // Xóa các prefix "email:", "dob:", "phone:" khỏi thông báo lỗi
      errorMessage = errorMessage
        .replace(/email:\s*/gi, '')
        .replace(/dob:\s*/gi, '')
        .replace(/phone:\s*/gi, '')
        .replace(/name:\s*/gi, '')
        .replace(/address:\s*/gi, '');

      // Show error message inside form, don't close form
      showFormMessage('error', errorMessage);
    }
  };

  return (
    <div className="movie-modal-overlay" onClick={onClose}>
      <div className="movie-modal" onClick={(e) => e.stopPropagation()}>
        <div className="movie-modal__header">
          <h2>Chỉnh sửa thông tin cá nhân</h2>
          <button className="movie-modal__close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="movie-modal__content">
          {/* Message inside form */}
          {formMessage.text && (
            <div className={`mb-4 px-4 py-3 rounded-lg font-semibold transition-all duration-300 ${
              formMessage.type === 'success' 
                ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                : 'bg-red-500/20 text-red-400 border border-red-500/50'
            }`}>
              {formMessage.text}
            </div>
          )}
          <div className="movie-form">
            <div className="movie-form__group">
              <label>Họ và tên <span className="required">*</span></label>
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                placeholder="Nhập họ và tên"
              />
            </div>
            <div className="movie-form__row">
              <div className="movie-form__group">
                <label>Email <span className="required">*</span></label>
                <input
                  type="email"
                  value={editData.email}
                  readOnly
                  style={{ cursor: 'not-allowed', backgroundColor: '#1a1415', opacity: 0.7 }}
                  placeholder="Nhập email"
                  title="Email không thể thay đổi"
                />
              </div>
              <div className="movie-form__group">
                <label>Số điện thoại <span className="required">*</span></label>
                <input
                  type="tel"
                  value={editData.phone}
                  onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                  placeholder="Nhập số điện thoại"
                />
              </div>
            </div>
            <div className="movie-form__group">
              <label>Ngày sinh <span className="required">*</span></label>
              <input
                type="date"
                value={editData.dob}
                onChange={(e) => setEditData({ ...editData, dob: e.target.value })}
              />
            </div>
            <div className="movie-form__group">
              <label>Địa chỉ - Mô tả <span className="required">*</span></label>
              <input
                type="text"
                value={editData.addressDescription}
                onChange={(e) => setEditData({ ...editData, addressDescription: e.target.value })}
                placeholder="Số nhà, đường, phường/xã, quận/huyện"
              />
            </div>
            <div className="movie-form__group">
              <label>Tỉnh/Thành phố <span className="required">*</span></label>
              <select
                value={editData.addressProvince}
                onChange={(e) => setEditData({ ...editData, addressProvince: e.target.value })}
              >
                <option value="">-- Chọn tỉnh/thành phố --</option>
                {PROVINCES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="movie-modal__footer">
          <button className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button className="btn btn--primary" onClick={handleSaveChanges}>
            Lưu thay đổi
          </button>
        </div>
      </div>
    </div>
  );
}
