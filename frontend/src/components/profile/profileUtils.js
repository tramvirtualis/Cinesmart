export const PROVINCES = [
  'Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'An Giang', 'Bà Rịa - Vũng Tàu',
  'Bắc Giang', 'Bắc Kạn', 'Bạc Liêu', 'Bắc Ninh', 'Bến Tre', 'Bình Định', 'Bình Dương',
  'Bình Phước', 'Bình Thuận', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Đắk Nông', 'Điện Biên',
  'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Giang', 'Hà Nam', 'Hà Tĩnh', 'Hải Dương',
  'Hậu Giang', 'Hòa Bình', 'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum', 'Lai Châu',
  'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An', 'Nam Định', 'Nghệ An', 'Ninh Bình',
  'Ninh Thuận', 'Phú Thọ', 'Phú Yên', 'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh',
  'Quảng Trị', 'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình', 'Thái Nguyên', 'Thanh Hóa',
  'Thừa Thiên Huế', 'Tiền Giang', 'Trà Vinh', 'Tuyên Quang', 'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái'
];

export const PROFILE_TABS = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'vouchers', label: 'Voucher' },
  { key: 'expenses', label: 'Chi tiêu' },
  { key: 'wallet', label: 'Ví Cinesmart' },
  { key: 'pin', label: 'Cài đặt PIN' },
  { key: 'password', label: 'Cập nhật mật khẩu' },
  { key: 'loyalty', label: 'Khách hàng thân thiết' },
];

export const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const getStoredUser = () => JSON.parse(localStorage.getItem('user')) || {};

/**
 * Dữ liệu hiển thị trên trang Profile. `profile` (từ API) được ưu tiên,
 * các thống kê không có trong API lấy từ user lưu ở localStorage.
 */
export const toUserData = (profile, storedUser = {}) => ({
  userId: profile.userId || '',
  name: profile.name || '',
  email: profile.email || '',
  phone: profile.phone || '',
  dob: profile.dob || '',
  joinDate: storedUser.joinDate || '',
  address: {
    description: profile.address?.description || '',
    province: profile.address?.province || '',
  },
  avatar: profile.avatar || null,
  totalBookings: storedUser.totalBookings || 0,
  totalSpent: storedUser.totalSpent || 0,
  favoriteMovies: storedUser.favoriteMovies || 0,
  tier: profile.tier || 'MEMBER',
  totalSpendLast12Months: profile.totalSpendLast12Months || 0,
});
