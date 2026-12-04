import { useState, useEffect, useRef } from 'react';
import { bannerService } from '../../services/bannerService';
import ConfirmDeleteModal from '../Common/ConfirmDeleteModal';
import BannerStats from './banners/BannerStats.jsx';
import BannerList from './banners/BannerList.jsx';
import BannerFormModal from './banners/BannerFormModal.jsx';
import useBannerDragDrop from './banners/useBannerDragDrop';
import useBannerForm from './banners/useBannerForm';
import '../../styles/admin/banner-management.css';

// Banner Management Component
function BannerManagement({ banners: initialBannersList, onBannersChange }) {
  const [banners, setBanners] = useState(initialBannersList || []);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    imageFile: null,
    displayOrder: null
  });
  const [imagePreview, setImagePreview] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [notification, setNotification] = useState(null);
  const [savingBanner, setSavingBanner] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [filterActive, setFilterActive] = useState('ALL'); // ALL, ACTIVE, INACTIVE
  const [togglingBannerId, setTogglingBannerId] = useState(null);
  const [draggedBannerId, setDraggedBannerId] = useState(null);
  const [dragOverBannerId, setDragOverBannerId] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState(false);
  const modalBodyRef = useRef(null);

  // Notification component
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Scroll to form when editing banner
  useEffect(() => {
    if (showModal && editingBanner && modalBodyRef.current) {
      setTimeout(() => {
        modalBodyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  }, [showModal, editingBanner]);

  // Load banners from API on mount
  useEffect(() => {
    const loadBanners = async () => {
      const token = localStorage.getItem('jwt');
      if (!token) {
        setError('Vui lòng đăng nhập để tiếp tục');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const result = await bannerService.getAllBanners();
        if (result.success) {
          const mappedBanners = (result.data || []).map(banner => ({
            id: banner.id,
            name: banner.name || '',
            image: banner.image || '',
            isActive: banner.isActive !== undefined ? banner.isActive : true,
            displayOrder: banner.displayOrder !== undefined ? banner.displayOrder : 0
          }));
          setBanners(mappedBanners);
          if (onBannersChange) {
            onBannersChange(mappedBanners);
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
        setError(err.message || 'Không thể tải danh sách banner');
      } finally {
        setLoading(false);
      }
    };
    loadBanners();
  }, []);

  // Sync with parent banners when they change
  useEffect(() => {
    if (initialBannersList && initialBannersList.length >= 0) {
      if (banners.length === 0 && initialBannersList.length > 0) {
        setBanners(initialBannersList);
      }
    }
  }, [initialBannersList]);

  const {
    handleChange,
    handleSave,
    handleEdit,
    handleDelete,
    handleCloseModal,
    handleAddNew,
  } = useBannerForm({ setImagePreview, setFormData, formData, setValidationErrors, validationErrors, setUploadingImage, showNotification, setSavingBanner, setError, editingBanner, setBanners, onBannersChange, setEditingBanner, setShowModal, modalBodyRef, setLoading, setDeleteConfirm });
  const {
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    filteredBanners,
    handleDrop,
    handleDragEnd,
  } = useBannerDragDrop({ setDraggedBannerId, draggedBannerId, setDragOverBannerId, banners, filterActive, setUpdatingOrder, setBanners, onBannersChange, showNotification });
  // Handle toggle active
  const handleToggleActive = async (bannerId) => {
    setTogglingBannerId(bannerId);
    try {
      const result = await bannerService.toggleBannerActive(bannerId);
      if (result.success) {
        // Reload banners
        const reloadResult = await bannerService.getAllBanners();
        if (reloadResult.success) {
          const mappedBanners = (reloadResult.data || []).map(banner => ({
            id: banner.id,
            name: banner.name || '',
            image: banner.image || '',
            isActive: banner.isActive !== undefined ? banner.isActive : true,
            displayOrder: banner.displayOrder !== undefined ? banner.displayOrder : 0
          }));
          setBanners(mappedBanners);
          if (onBannersChange) {
            onBannersChange(mappedBanners);
          }
        }
        showNotification(result.message || 'Cập nhật trạng thái banner thành công', 'success');
      } else {
        showNotification(result.error || 'Không thể cập nhật trạng thái banner', 'error');
      }
    } catch (err) {
      console.error('Error toggling banner active:', err);
      showNotification(err.message || 'Không thể cập nhật trạng thái banner', 'error');
    } finally {
      setTogglingBannerId(null);
    }
  };

  return (
    <div className="banner-management">
      {/* Notification */}
      {notification && (
        <div className={`banner-notification banner-notification--${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="banner-management__header">
        <div className="banner-management__title-section">
          <h2 className="banner-management__title">Quản lý Banner</h2>
          <p className="banner-management__subtitle">
            Quản lý các banner hiển thị trên trang chủ
          </p>
        </div>
        <button
          className="btn btn--primary"
          onClick={handleAddNew}
          disabled={loading}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <span>Thêm Banner</span>
        </button>
      </div>

      {/* Filter */}
      <BannerStats
        banners={banners}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />

      {/* Error Message */}
      {error && (
        <div className="banner-management__error">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      <BannerList
        loading={loading}
        banners={banners}
        handleAddNew={handleAddNew}
        filteredBanners={filteredBanners}
        updatingOrder={updatingOrder}
        handleDragStart={handleDragStart}
        handleDragOver={handleDragOver}
        handleDragLeave={handleDragLeave}
        handleDrop={handleDrop}
        handleDragEnd={handleDragEnd}
        draggedBannerId={draggedBannerId}
        dragOverBannerId={dragOverBannerId}
        handleEdit={handleEdit}
        setDeleteConfirm={setDeleteConfirm}
        togglingBannerId={togglingBannerId}
        handleToggleActive={handleToggleActive}
      />

      {/* Create/Edit Modal */}
      <BannerFormModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
        editingBanner={editingBanner}
        modalBodyRef={modalBodyRef}
        formData={formData}
        handleChange={handleChange}
        validationErrors={validationErrors}
        imagePreview={imagePreview}
        setImagePreview={setImagePreview}
        setFormData={setFormData}
        uploadingImage={uploadingImage}
        savingBanner={savingBanner}
        handleSave={handleSave}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => handleDelete(deleteConfirm)}
        title="Xóa Banner"
        message="Bạn có chắc chắn muốn xóa banner này? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        isDeleting={loading}
      />
    </div>
  );
}

export default BannerManagement;

