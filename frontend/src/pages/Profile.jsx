import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import TierBenefitsModal from '../components/TierBenefitsModal.jsx';
import ProfileHeader from '../components/profile/ProfileHeader.jsx';
import OverviewTab from '../components/profile/OverviewTab.jsx';
import LoyaltyTab from '../components/profile/LoyaltyTab.jsx';
import VouchersTab from '../components/profile/VouchersTab.jsx';
import ExpensesTab from '../components/profile/ExpensesTab.jsx';
import WalletTab from '../components/profile/WalletTab.jsx';
import PinTab from '../components/profile/PinTab.jsx';
import PasswordTab from '../components/profile/PasswordTab.jsx';
import EditProfileModal from '../components/profile/EditProfileModal.jsx';
import { PROFILE_TABS, getStoredUser, toUserData } from '../components/profile/profileUtils';
import { uploadAvatar, getCurrentProfile } from '../services/customer.js';
import { customerVoucherService } from '../services/customerVoucherService';
import { voucherService } from '../services/voucherService';

const TAB_KEYS = PROFILE_TABS.map((tab) => tab.key);

export default function Profile() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [userData, setUserData] = useState(() => toUserData(getStoredUser(), getStoredUser()));
  const [activeTab, setActiveTab] = useState(() => {
    const tabFromUrl = searchParams.get('tab');
    return TAB_KEYS.includes(tabFromUrl) ? tabFromUrl : 'overview';
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isBenefitsModalOpen, setIsBenefitsModalOpen] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [vouchers, setVouchers] = useState([]);
  const [publicVouchers, setPublicVouchers] = useState([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [savingVoucherId, setSavingVoucherId] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Load user profile from API (fallback: localStorage)
  useEffect(() => {
    const loadUserProfile = async () => {
      const storedUser = getStoredUser();
      if (!localStorage.getItem('jwt')) {
        if (storedUser.userId) setUserData(toUserData(storedUser, storedUser));
        return;
      }

      try {
        const profile = await getCurrentProfile();
        setUserData(toUserData(profile, storedUser));

        storedUser.avatar = profile.avatar;
        storedUser.name = profile.name;
        storedUser.email = profile.email;
        storedUser.phone = profile.phone;
        storedUser.dob = profile.dob;
        if (profile.address) {
          storedUser.address = profile.address;
        }
        storedUser.tier = profile.tier;
        storedUser.totalSpendLast12Months = profile.totalSpendLast12Months;
        localStorage.setItem('user', JSON.stringify(storedUser));

        // Header cập nhật avatar
        window.dispatchEvent(new Event('userUpdated'));
      } catch (error) {
        console.error('Error loading profile from API:', error);
        if (storedUser.userId) setUserData(toUserData(storedUser, storedUser));
      }
    };

    loadUserProfile();
  }, []);

  // Reload hạng thành viên / chi tiêu sau khi thanh toán thành công
  useEffect(() => {
    const handlePaymentSuccess = async () => {
      if (!localStorage.getItem('jwt')) return;
      try {
        const profile = await getCurrentProfile();
        setUserData(prev => ({
          ...prev,
          tier: profile.tier || 'MEMBER',
          totalSpendLast12Months: profile.totalSpendLast12Months || 0,
        }));
        const storedUser = getStoredUser();
        storedUser.tier = profile.tier;
        storedUser.totalSpendLast12Months = profile.totalSpendLast12Months;
        localStorage.setItem('user', JSON.stringify(storedUser));
      } catch (error) {
        console.error('Error reloading profile after payment:', error);
      }
    };

    window.addEventListener('paymentSuccess', handlePaymentSuccess);
    return () => window.removeEventListener('paymentSuccess', handlePaymentSuccess);
  }, []);

  // Voucher đã lưu + voucher công khai (dùng cho tab Voucher và Khách hàng thân thiết)
  useEffect(() => {
    const loadVouchers = async () => {
      if (!localStorage.getItem('jwt')) {
        setVouchers([]);
        setPublicVouchers([]);
        return;
      }

      setLoadingVouchers(true);
      try {
        const [savedResult, publicResult] = await Promise.all([
          customerVoucherService.getUserVouchers(),
          voucherService.getPublicVouchers()
        ]);
        setVouchers(savedResult.success ? savedResult.data || [] : []);
        setPublicVouchers(publicResult.success ? publicResult.data || [] : []);
      } catch (error) {
        console.error('Error loading vouchers:', error);
        setVouchers([]);
        setPublicVouchers([]);
      } finally {
        setLoadingVouchers(false);
      }
    };

    loadVouchers();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSaveTierVoucher = async (voucherId) => {
    setSavingVoucherId(voucherId);
    try {
      await customerVoucherService.saveVoucher(voucherId);
      const savedResult = await customerVoucherService.getUserVouchers();
      if (savedResult.success) {
        setVouchers(savedResult.data || []);
      }
      showMessage('success', 'Đã lưu ưu đãi thành công!');
    } catch (error) {
      showMessage('error', error.response?.data?.message || error.message || 'Không thể lưu ưu đãi');
    } finally {
      setSavingVoucherId(null);
    }
  };

  // Đổi tab và cập nhật ?tab= trên URL (overview là mặc định nên không ghi lên URL)
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const newSearchParams = new URLSearchParams(searchParams);
    if (tab === 'overview') {
      newSearchParams.delete('tab');
    } else {
      newSearchParams.set('tab', tab);
    }
    setSearchParams(newSearchParams, { replace: true });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showMessage('error', 'Chỉ chấp nhận file ảnh');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showMessage('error', 'Kích thước file không được vượt quá 5MB');
      return;
    }

    try {
      setUploadingAvatar(true);
      const avatarUrl = await uploadAvatar(userData.userId, file);
      setUserData(prev => ({ ...prev, avatar: avatarUrl }));

      const storedUser = getStoredUser();
      storedUser.avatar = avatarUrl;
      localStorage.setItem('user', JSON.stringify(storedUser));
      window.dispatchEvent(new Event('userUpdated'));

      showMessage('success', 'Cập nhật ảnh đại diện thành công');
    } catch (error) {
      showMessage('error', error.message || 'Có lỗi xảy ra khi upload ảnh');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen cinema-mood">
      <Header />
      <main className="main">
        <section className="section">
          <div className="container">
            <ProfileHeader
              userData={userData}
              uploadingAvatar={uploadingAvatar}
              onAvatarUpload={handleAvatarUpload}
            />

            <div className="profile-tabs">
              {PROFILE_TABS.map((tab) => (
                <button
                  key={tab.key}
                  className={`profile-tab ${activeTab === tab.key ? 'profile-tab--active' : ''}`}
                  onClick={() => handleTabChange(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="profile-content">
              {activeTab === 'overview' && (
                <OverviewTab userData={userData} onEdit={() => setIsEditing(true)} />
              )}
              {activeTab === 'loyalty' && (
                <LoyaltyTab
                  userData={userData}
                  vouchers={vouchers}
                  publicVouchers={publicVouchers}
                  loadingVouchers={loadingVouchers}
                  savingVoucherId={savingVoucherId}
                  onSaveVoucher={handleSaveTierVoucher}
                  onOpenBenefits={() => setIsBenefitsModalOpen(true)}
                />
              )}
              {activeTab === 'vouchers' && (
                <VouchersTab vouchers={vouchers} loadingVouchers={loadingVouchers} />
              )}
              {activeTab === 'expenses' && <ExpensesTab />}
              {activeTab === 'wallet' && <WalletTab />}
              {activeTab === 'pin' && <PinTab />}
              {activeTab === 'password' && <PasswordTab />}
            </div>
          </div>
        </section>
      </main>

      {isEditing && (
        <EditProfileModal
          userData={userData}
          onClose={() => setIsEditing(false)}
          onSaved={setUserData}
        />
      )}

      {message.text && (
        <div className={`fixed top-20 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transition-all duration-300 ${
          message.type === 'success'
            ? 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
        }`}>
          {message.text}
        </div>
      )}

      <TierBenefitsModal
        isOpen={isBenefitsModalOpen}
        onClose={() => setIsBenefitsModalOpen(false)}
        currentTier={userData.tier}
      />

      <Footer />
    </div>
  );
}
