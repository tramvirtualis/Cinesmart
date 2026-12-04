import { bannerService } from '../../../services/bannerService';

export default function useBannerDragDrop({ setDraggedBannerId, draggedBannerId, setDragOverBannerId, banners, filterActive, setUpdatingOrder, setBanners, onBannersChange, showNotification }) {
  // Handle drag start
  const handleDragStart = (e, bannerId) => {
    setDraggedBannerId(bannerId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
    e.target.style.opacity = '0.5';
  };

  // Handle drag over
  const handleDragOver = (e, bannerId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (bannerId !== draggedBannerId) {
      setDragOverBannerId(bannerId);
    }
  };

  // Handle drag leave
  const handleDragLeave = () => {
    setDragOverBannerId(null);
  };

  // Sort banners by displayOrder before filtering
  const sortedBanners = [...banners].sort((a, b) => {
    const orderA = a.displayOrder !== undefined ? a.displayOrder : 999;
    const orderB = b.displayOrder !== undefined ? b.displayOrder : 999;
    return orderA - orderB;
  });

  // Filter banners
  const filteredBanners = sortedBanners.filter(banner => {
    if (filterActive === 'ACTIVE') return banner.isActive === true;
    if (filterActive === 'INACTIVE') return banner.isActive === false;
    return true; // ALL
  });

  // Handle drop
  const handleDrop = async (e, targetBannerId) => {
    e.preventDefault();
    setDragOverBannerId(null);

    if (!draggedBannerId || draggedBannerId === targetBannerId) {
      setDraggedBannerId(null);
      return;
    }

    const draggedBanner = banners.find(b => b.id === draggedBannerId);
    const targetBanner = banners.find(b => b.id === targetBannerId);

    if (!draggedBanner || !targetBanner) {
      setDraggedBannerId(null);
      return;
    }

    // Tìm index của banner được kéo và banner đích trong filteredBanners
    const draggedIndex = filteredBanners.findIndex(b => b.id === draggedBannerId);
    const targetIndex = filteredBanners.findIndex(b => b.id === targetBannerId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedBannerId(null);
      return;
    }

    // Tạo mảng mới với thứ tự đã thay đổi (dựa trên filteredBanners)
    const newFilteredBanners = [...filteredBanners];
    const [removed] = newFilteredBanners.splice(draggedIndex, 1);
    newFilteredBanners.splice(targetIndex, 0, removed);

    // Tạo map để cập nhật displayOrder cho các banners đã được sắp xếp lại
    // Sử dụng index trong filteredBanners làm displayOrder mới
    const orderMap = new Map();
    newFilteredBanners.forEach((banner, index) => {
      orderMap.set(banner.id, index);
    });

    // Cập nhật displayOrder cho tất cả banners
    // Các banners trong filteredBanners sẽ có displayOrder mới theo index
    // Các banners không trong filter sẽ giữ nguyên displayOrder cũ
    setUpdatingOrder(true);
    try {
      const updatePromises = [];

      // Cập nhật displayOrder cho các banners trong filteredBanners
      newFilteredBanners.forEach((banner, index) => {
        const newOrder = index;
        const oldBanner = sortedBanners.find(b => b.id === banner.id);
        if (oldBanner && oldBanner.displayOrder !== newOrder) {
          updatePromises.push(
            bannerService.updateBanner(banner.id, {
              name: banner.name,
              image: banner.image,
              isActive: banner.isActive,
              displayOrder: newOrder
            })
          );
        }
      });

      if (updatePromises.length > 0) {
        await Promise.all(updatePromises);
      }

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
        showNotification('Cập nhật thứ tự banner thành công', 'success');
      }
    } catch (err) {
      console.error('Error updating banner order:', err);
      showNotification(err.message || 'Không thể cập nhật thứ tự banner', 'error');
    } finally {
      setUpdatingOrder(false);
      setDraggedBannerId(null);
    }
  };

  // Handle drag end
  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedBannerId(null);
    setDragOverBannerId(null);
  };


  return {
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    filteredBanners,
    handleDrop,
    handleDragEnd,
  };
}
