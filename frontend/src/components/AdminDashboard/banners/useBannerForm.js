import { bannerService } from '../../../services/bannerService';
import cloudinaryService from '../../../services/cloudinaryService';

export default function useBannerForm({ setImagePreview, setFormData, formData, setValidationErrors, validationErrors, setUploadingImage, showNotification, setSavingBanner, setError, editingBanner, setBanners, onBannersChange, setEditingBanner, setShowModal, modalBodyRef, setLoading, setDeleteConfirm }) {
  // Handle image file upload
  const onUploadImage = async (file) => {
    if (!file) {
      setImagePreview('');
      setFormData({ ...formData, imageFile: null, image: '' });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setValidationErrors({ ...validationErrors, image: 'Vui lòng chọn file ảnh hợp lệ' });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setValidationErrors({ ...validationErrors, image: 'Kích thước ảnh không được vượt quá 5MB' });
      return;
    }

    setUploadingImage(true);
    setValidationErrors({ ...validationErrors, image: null });

    try {
      // Upload to Cloudinary
      const uploadResult = await cloudinaryService.uploadSingle(file);

      if (uploadResult.success && uploadResult.url) {
        setFormData({
          ...formData,
          image: uploadResult.url,
          imageFile: file
        });
        setImagePreview(uploadResult.url);
        setValidationErrors({ ...validationErrors, image: null });
      } else {
        setValidationErrors({ ...validationErrors, image: uploadResult.error || 'Không thể upload ảnh' });
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      setValidationErrors({ ...validationErrors, image: err.message || 'Không thể upload ảnh' });
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle form input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'imageFile' && files && files.length > 0) {
      onUploadImage(files[0]);
    } else {
      setFormData({ ...formData, [name]: value });
      // Clear validation error when user types
      if (validationErrors[name]) {
        setValidationErrors({ ...validationErrors, [name]: null });
      }
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};

    if (!formData.name || formData.name.trim() === '') {
      errors.name = 'Vui lòng nhập tên banner';
    }

    if (!formData.image || formData.image.trim() === '') {
      errors.image = 'Vui lòng upload ảnh banner';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle save (create or update)
  const handleSave = async () => {
    if (!validateForm()) {
      showNotification('Vui lòng điền đầy đủ thông tin', 'error');
      return;
    }

    setSavingBanner(true);
    setError(null);

    try {
      const bannerData = {
        name: formData.name.trim(),
        image: formData.image.trim(),
        displayOrder: null // Tự động gán khi lưu
      };

      let result;
      if (editingBanner) {
        // Update existing banner
        result = await bannerService.updateBanner(editingBanner.id, bannerData);
      } else {
        // Create new banner
        result = await bannerService.createBanner(bannerData);
      }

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

        showNotification(
          editingBanner ? 'Cập nhật banner thành công' : 'Tạo banner thành công',
          'success'
        );
        handleCloseModal();
      } else {
        setError(result.error || 'Không thể lưu banner');
        showNotification(result.error || 'Không thể lưu banner', 'error');
      }
    } catch (err) {
      console.error('Error saving banner:', err);
      setError(err.message || 'Không thể lưu banner');
      showNotification(err.message || 'Không thể lưu banner', 'error');
    } finally {
      setSavingBanner(false);
    }
  };

  // Handle edit
  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      name: banner.name || '',
      image: banner.image || '',
      imageFile: null,
      displayOrder: banner.displayOrder !== undefined ? banner.displayOrder : null
    });
    setImagePreview(banner.image || '');
    setValidationErrors({});
    setShowModal(true);

    // Scroll xuống form sau khi modal mở
    setTimeout(() => {
      if (modalBodyRef.current) {
        modalBodyRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  // Handle delete
  const handleDelete = async (bannerId) => {
    setLoading(true);
    setError(null);

    try {
      const result = await bannerService.deleteBanner(bannerId);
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

        setDeleteConfirm(null); // Đóng modal sau khi xóa thành công
        showNotification('Xóa banner thành công', 'success');
      } else {
        setDeleteConfirm(null); // Đóng modal khi xóa thất bại
        setError(result.error || 'Không thể xóa banner');
        showNotification(result.error || 'Không thể xóa banner', 'error');
      }
    } catch (err) {
      console.error('Error deleting banner:', err);
      setDeleteConfirm(null); // Đóng modal khi có lỗi
      setError(err.message || 'Không thể xóa banner');
      showNotification(err.message || 'Không thể xóa banner', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBanner(null);
    setFormData({
      name: '',
      image: '',
      imageFile: null,
      displayOrder: null
    });
    setImagePreview('');
    setValidationErrors({});
    setError(null);
  };

  // Handle add new
  const handleAddNew = () => {
    setEditingBanner(null);
    setFormData({
      name: '',
      image: '',
      imageFile: null,
      displayOrder: null
    });
    setImagePreview('');
    setValidationErrors({});
    setError(null);
    setShowModal(true);
  };


  return {
    handleChange,
    handleSave,
    handleEdit,
    handleDelete,
    handleCloseModal,
    handleAddNew,
  };
}
