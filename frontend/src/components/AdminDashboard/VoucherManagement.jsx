import { useState, useEffect } from 'react';
import { voucherService } from '../../services/voucherService';
import { useEnums } from '../../hooks/useEnums';
import ConfirmDeleteModal from '../Common/ConfirmDeleteModal';
import VoucherNotification from './vouchers/VoucherNotification.jsx';
import VoucherErrorBanner from './vouchers/VoucherErrorBanner.jsx';
import VoucherToolbar from './vouchers/VoucherToolbar.jsx';
import VoucherTable from './vouchers/VoucherTable.jsx';
import VoucherFormModal from './vouchers/VoucherFormModal.jsx';
import useVoucherActions from './vouchers/useVoucherActions';

// Voucher Management Component
function VoucherManagement({ vouchers: initialVouchersList, onVouchersChange }) {
  const { enums, loading: enumsLoading } = useEnums();
  const [vouchers, setVouchers] = useState(initialVouchersList || []);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterScope, setFilterScope] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    discountType: 'PERCENT',
    discountValue: '',
    maxDiscount: '',
    minOrder: '',
    startDate: '',
    endDate: '',
    isPublic: true,
    scope: 'PUBLIC',
    image: '',
    imageFile: null
  });
  const [imagePreview, setImagePreview] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [notification, setNotification] = useState(null);
  const [savingVoucher, setSavingVoucher] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Notification component
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Use mapping functions from voucherService
  const { mapDiscountTypeFromBackend, mapVoucherScopeFromBackend } = voucherService;

  // Load vouchers from API on mount
  useEffect(() => {
    const loadVouchers = async () => {
      const token = localStorage.getItem('jwt');
      if (!token) {
        setError('Vui lòng đăng nhập để tiếp tục');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await voucherService.getAllVouchers();
        if (result.success) {
          // Map vouchers from backend format to frontend format
          const mappedVouchers = (result.data || []).map(voucher => mapVoucherFromBackend(voucher));
          setVouchers(mappedVouchers);
          if (onVouchersChange) {
            onVouchersChange(mappedVouchers);
          }
          // Save to localStorage for Events page
          try {
            localStorage.setItem('adminVouchers', JSON.stringify(mappedVouchers));
          } catch (e) {
            console.error('Failed to save vouchers to localStorage', e);
          }
        } else {
          setError(result.error);
          if (result.error.includes('đăng nhập') || result.error.includes('hết hạn')) {
            setTimeout(() => {
              window.location.href = '/signin';
            }, 2000);
          }
        }
      } catch (err) {
        setError(err.message || 'Không thể tải danh sách voucher');
      } finally {
        setLoading(false);
      }
    };
    loadVouchers();
  }, []); // Only run on mount

  // Sync with parent vouchers when they change (for backward compatibility)
  useEffect(() => {
    if (initialVouchersList && initialVouchersList.length >= 0) {
      // Only sync if we don't have vouchers loaded from API yet
      if (vouchers.length === 0 && initialVouchersList.length > 0) {
        setVouchers(initialVouchersList);
      }
    }
  }, [initialVouchersList]);

  // Map voucher from backend format to frontend format
  const mapVoucherFromBackend = (voucher) => {
    const discountType = mapDiscountTypeFromBackend(voucher.discountType);
    const isPublic = mapVoucherScopeFromBackend(voucher.scope);
    
    // Determine status based on dates (only compare dates, not time)
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Reset time to start of day
    
    const startDate = voucher.startDate ? new Date(voucher.startDate.split('T')[0]) : null;
    const endDate = voucher.endDate ? new Date(voucher.endDate.split('T')[0]) : null;
    
    let status = 'active'; // 'upcoming', 'active', 'expired'
    if (startDate && endDate) {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999); // End of day
      
      if (now < startDate) {
        status = 'upcoming'; // Chưa đến ngày bắt đầu
      } else if (now >= startDate && now <= endDate) {
        status = 'active'; // Đang hoạt động
      } else {
        status = 'expired'; // Đã hết hạn
      }
    }
    
    return {
      voucherId: voucher.voucherId,
      code: voucher.code,
      name: voucher.name,
      description: voucher.description || '',
      discountType: discountType,
      discountValue: voucher.discountValue,
      maxDiscount: voucher.maxDiscountAmount || 0,
      minOrder: voucher.minOrderAmount || 0,
      startDate: voucher.startDate ? voucher.startDate.split('T')[0] : '',
      endDate: voucher.endDate ? voucher.endDate.split('T')[0] : '',
      isPublic: isPublic,
      scope: voucher.scope || 'PUBLIC',
      image: voucher.image || '',
      status: status, // 'upcoming', 'active', 'expired'
    };
  };

  const filtered = vouchers.filter(v => {
    const matchesSearch =
      v.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filter by status: '' = all, 'true' = active, 'upcoming' = upcoming, 'expired' = expired
    let matchesStatus = true;
    if (filterStatus !== '') {
      if (filterStatus === 'true') {
        matchesStatus = v.status === 'active';
      } else if (filterStatus === 'upcoming') {
        matchesStatus = v.status === 'upcoming';
      } else if (filterStatus === 'expired') {
        matchesStatus = v.status === 'expired';
      }
    }
    
    const matchesType = !filterType || v.discountType === filterType;
    const matchesScope = !filterScope || v.scope === filterScope;
    return matchesSearch && matchesStatus && matchesType && matchesScope;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentVouchers = filtered.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterType, filterScope]);

  // Get status display info
  const getStatusInfo = (status) => {
    switch (status) {
      case 'upcoming':
        return { text: 'Sắp diễn ra', color: '#ff9800' };
      case 'active':
        return { text: 'Hoạt động', color: '#4caf50' };
      case 'expired':
        return { text: 'Đã kết thúc', color: '#9e9e9e' };
      default:
        return { text: 'Hoạt động', color: '#4caf50' };
    }
  };

  const {
    handleAdd,
    handleEdit,
    handleSave,
    handleDelete,
    confirmDelete,
    onUploadImage,
  } = useVoucherActions({ setEditingVoucher, setFormData, setImagePreview, setValidationErrors, setError, setShowModal, formData, setSavingVoucher, editingVoucher, mapVoucherFromBackend, setVouchers, onVouchersChange, showNotification, vouchers, setDeleteConfirm, deleteConfirm, setLoading });
  const discountBadge = (v) => {
    if (v.discountType === 'PERCENT') return `-${v.discountValue}%`;
    return `-${new Intl.NumberFormat('vi-VN').format(v.discountValue)}đ`;
  };

  return (
    <>
      {/* Notification Toast */}
      <VoucherNotification
        notification={notification}
        setNotification={setNotification}
      />

      <div className="admin-card">
        {/* Error message */}
        <VoucherErrorBanner
          error={error}
          showModal={showModal}
          setError={setError}
        />

        {/* Loading indicator */}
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
              style={{ animation: 'spin 1s linear infinite' }}
            >
              <circle cx="12" cy="12" r="10" strokeDasharray="31.416" strokeDashoffset="31.416">
                <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416;0 31.416" repeatCount="indefinite"/>
                <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416;-31.416" repeatCount="indefinite"/>
              </circle>
            </svg>
            <span style={{ fontWeight: 500 }}>Đang tải danh sách voucher...</span>
          </div>
        )}

        <VoucherToolbar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterType={filterType}
          setFilterType={setFilterType}
          enums={enums}
          filterScope={filterScope}
          setFilterScope={setFilterScope}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          handleAdd={handleAdd}
          loading={loading}
          enumsLoading={enumsLoading}
        />
        <VoucherTable
          loading={loading}
          filtered={filtered}
          currentVouchers={currentVouchers}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
          getStatusInfo={getStatusInfo}
          discountBadge={discountBadge}
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />

        <VoucherFormModal
          showModal={showModal}
          savingVoucher={savingVoucher}
          setShowModal={setShowModal}
          setImagePreview={setImagePreview}
          setValidationErrors={setValidationErrors}
          setError={setError}
          editingVoucher={editingVoucher}
          error={error}
          validationErrors={validationErrors}
          handleSave={handleSave}
          formData={formData}
          setFormData={setFormData}
          enums={enums}
          onUploadImage={onUploadImage}
          imagePreview={imagePreview}
          enumsLoading={enumsLoading}
        />

        {/* Delete Confirmation Modal */}
        <ConfirmDeleteModal
          isOpen={deleteConfirm !== null}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={confirmDelete}
          title={deleteConfirm?.name}
          message={deleteConfirm ? `Bạn có chắc chắn muốn xóa voucher "${deleteConfirm.name}"?` : ''}
          confirmText="Xóa voucher"
          isDeleting={loading}
        />
      </div>
    </>
  );
}

export default VoucherManagement;
