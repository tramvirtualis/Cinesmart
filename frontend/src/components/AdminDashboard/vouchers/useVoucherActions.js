import { voucherService } from '../../../services/voucherService';
import cloudinaryService from '../../../services/cloudinaryService';

export default function useVoucherActions({ setEditingVoucher, setFormData, setImagePreview, setValidationErrors, setError, setShowModal, formData, setSavingVoucher, editingVoucher, mapVoucherFromBackend, setVouchers, onVouchersChange, showNotification, vouchers, setDeleteConfirm, deleteConfirm, setLoading }) {
  const handleAdd = () => {
    setEditingVoucher(null);
    setFormData({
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
    setImagePreview('');
    setValidationErrors({});
    setError(null);
    setShowModal(true);
  };

  const handleEdit = (v) => {
    setEditingVoucher(v);
    setFormData({
      code: v.code || '',
      name: v.name || '',
      description: v.description || '',
      discountType: v.discountType || 'PERCENT',
      discountValue: v.discountValue?.toString() || '',
      maxDiscount: v.maxDiscount?.toString() || '',
      minOrder: v.minOrder?.toString() || '',
      startDate: v.startDate || '',
      endDate: v.endDate || '',
      isPublic: v.isPublic !== undefined ? v.isPublic : true,
      scope: v.scope || 'PUBLIC',
      image: v.image || '',
      imageFile: null
    });
    setImagePreview(v.image || '');
    setValidationErrors({});
    setError(null);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Basic validation for UX
    const errors = {};
    const currentYear = new Date().getFullYear();
    const maxYear = currentYear + 10; // Cho phép tối đa 10 năm từ năm hiện tại
    const minYear = currentYear; // Tối thiểu là năm hiện tại

    if (!formData.code || formData.code.trim() === '') {
      errors.code = 'Mã voucher không được để trống';
    }
    if (!formData.name || formData.name.trim() === '') {
      errors.name = 'Tên voucher không được để trống';
    }
    if (!formData.discountValue || Number(formData.discountValue) <= 0) {
      errors.discountValue = 'Giá trị giảm giá phải lớn hơn 0';
    }
    if (!formData.startDate) {
      errors.startDate = 'Ngày bắt đầu không được để trống';
    } else {
      const startYear = new Date(formData.startDate).getFullYear();
      if (startYear < minYear) {
        errors.startDate = `Năm bắt đầu không được nhỏ hơn ${minYear}`;
      } else if (startYear > maxYear) {
        errors.startDate = `Năm bắt đầu không được lớn hơn ${maxYear}`;
      }
    }
    if (!formData.endDate) {
      errors.endDate = 'Ngày kết thúc không được để trống';
    } else {
      const endYear = new Date(formData.endDate).getFullYear();
      if (endYear < minYear) {
        errors.endDate = `Năm kết thúc không được nhỏ hơn ${minYear}`;
      } else if (endYear > maxYear) {
        errors.endDate = `Năm kết thúc không được lớn hơn ${maxYear}`;
      }
    }
    if (formData.startDate && formData.endDate) {
      if (formData.startDate > formData.endDate) {
        errors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      // Scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setValidationErrors({});
    setSavingVoucher(true);
    setError(null);

    try {
      // Upload image if there's a file (required if editing without existing image or creating new)
      let imageUrl = formData.image;
      if (formData.imageFile) {
        try {
          const uploadResult = await cloudinaryService.uploadSingle(formData.imageFile);
          if (uploadResult.success && uploadResult.url) {
            imageUrl = uploadResult.url;
          } else {
            setError(uploadResult.error || 'Không thể upload ảnh. Vui lòng thử lại.');
            setSavingVoucher(false);
            return;
          }
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          setError(uploadError.message || 'Không thể upload ảnh. Vui lòng thử lại.');
          setSavingVoucher(false);
          return;
        }
      } else if (!editingVoucher && !imageUrl) {
        // Khi tạo mới, có thể không bắt buộc ảnh, nhưng nếu cần thì uncomment dòng dưới
        // errors.image = 'Vui lòng upload ảnh voucher';
      }

      const voucherData = {
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description?.trim() || '',
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
        minOrder: formData.minOrder ? Number(formData.minOrder) : null,
        startDate: formData.startDate,
        endDate: formData.endDate,
        isPublic: formData.scope === 'PUBLIC',
        scope: formData.scope,
        image: imageUrl || null,
      };

      let result;
      if (editingVoucher) {
        result = await voucherService.updateVoucher(editingVoucher.voucherId, voucherData);
      } else {
        result = await voucherService.createVoucher(voucherData);
      }

      if (result.success) {
        // Reload vouchers from API
        const reloadResult = await voucherService.getAllVouchers();
        if (reloadResult.success) {
          const mappedVouchers = (reloadResult.data || []).map(voucher => mapVoucherFromBackend(voucher));
          setVouchers(mappedVouchers);
          if (onVouchersChange) {
            onVouchersChange(mappedVouchers);
          }
          // Save to localStorage
          try {
            localStorage.setItem('adminVouchers', JSON.stringify(mappedVouchers));
          } catch (e) {
            console.error('Failed to save vouchers to localStorage', e);
          }
        }
        setShowModal(false);
        setEditingVoucher(null);
        setImagePreview('');
        setFormData({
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
        showNotification(
          editingVoucher ? 'Cập nhật voucher thành công' : 'Tạo voucher thành công',
          'success'
        );
      } else {
        const errorMessage = result.error || 'Có lỗi xảy ra';
        let hasValidationErrors = false;

        if (result.validationErrors && typeof result.validationErrors === 'object') {
          setValidationErrors(result.validationErrors);
          hasValidationErrors = Object.keys(result.validationErrors).length > 0;
        } else if (errorMessage.includes(':')) {
          // Try to parse error message if it contains field names
          const parsedErrors = {};
          const errorLines = errorMessage.split('\n');
          errorLines.forEach(line => {
            const match = line.match(/(\w+):\s*(.+)/);
            if (match) {
              parsedErrors[match[1]] = match[2];
            }
          });
          if (Object.keys(parsedErrors).length > 0) {
            setValidationErrors(parsedErrors);
            hasValidationErrors = true;
          }
        }

        if (hasValidationErrors) {
          // Scroll to top of modal
          const modalContent = document.querySelector('.movie-modal__content');
          if (modalContent) {
            modalContent.scrollTop = 0;
          }
        }
        setError(errorMessage);
        showNotification(errorMessage, 'error');
      }
    } catch (err) {
      const errorMsg = err.message || 'Có lỗi xảy ra khi lưu voucher';
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setSavingVoucher(false);
    }
  };

  const handleDelete = async (voucherId) => {
    const voucher = vouchers.find(v => v.voucherId === voucherId);
    setDeleteConfirm({ voucherId, name: voucher?.name || 'voucher này' });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;

    setLoading(true);
    const voucherId = deleteConfirm.voucherId;
    try {
      const result = await voucherService.deleteVoucher(voucherId);
      if (result.success) {
        // Optimistic update: Xóa voucher khỏi danh sách ngay lập tức
        const updatedVouchers = vouchers.filter(v => v.voucherId !== voucherId);
        setVouchers(updatedVouchers);
        if (onVouchersChange) {
          onVouchersChange(updatedVouchers);
        }
        // Save to localStorage
        try {
          localStorage.setItem('adminVouchers', JSON.stringify(updatedVouchers));
        } catch (e) {
          console.error('Failed to save vouchers to localStorage', e);
        }

        // Đóng modal ngay sau khi cập nhật danh sách
        setDeleteConfirm(null);
        showNotification('Xóa voucher thành công', 'success');

        // Reload vouchers from API để đảm bảo đồng bộ (chạy ngầm, không chặn UI)
        try {
          const reloadResult = await voucherService.getAllVouchers();
          if (reloadResult.success) {
            const mappedVouchers = (reloadResult.data || []).map(voucher => mapVoucherFromBackend(voucher));
            setVouchers(mappedVouchers);
            if (onVouchersChange) {
              onVouchersChange(mappedVouchers);
            }
            // Save to localStorage
            try {
              localStorage.setItem('adminVouchers', JSON.stringify(mappedVouchers));
            } catch (e) {
              console.error('Failed to save vouchers to localStorage', e);
            }
          }
        } catch (reloadError) {
          // Nếu reload thất bại, vẫn giữ trạng thái đã xóa (vì xóa đã thành công)
          console.error('Failed to reload vouchers after delete:', reloadError);
        }
      } else {
        setDeleteConfirm(null); // Đóng modal khi xóa thất bại
        setError(result.error);
        showNotification(result.error || 'Không thể xóa voucher', 'error');
      }
    } catch (err) {
      const errorMsg = err.message || 'Không thể xóa voucher';
      setDeleteConfirm(null); // Đóng modal khi có lỗi
      setError(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const onUploadImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn file hình ảnh');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Kích thước ảnh tối đa 4MB');
      return;
    }
    setFormData(prev => ({ ...prev, imageFile: file, image: '' }));
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };


  return {
    handleAdd,
    handleEdit,
    handleSave,
    handleDelete,
    confirmDelete,
    onUploadImage,
  };
}
