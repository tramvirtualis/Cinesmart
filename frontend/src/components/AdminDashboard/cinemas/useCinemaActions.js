import cinemaComplexService from '../../../services/cinemaComplexService';

export default function useCinemaActions({ setEditingCinema, setCinemaFormData, setShowCinemaModal, showNotification, cinemaFormData, setLoading, editingCinema, setCinemas, onCinemasChange, cinemas, setDeleteConfirm, deleteConfirm, selectedCinema, setSelectedCinema, setSelectedRoom }) {
  // Handle cinema operations
  const handleAddCinema = () => {
    setEditingCinema(null);
    setCinemaFormData({ name: '', addressDescription: '', addressProvince: 'Hồ Chí Minh' });
    setShowCinemaModal(true);
  };

  const handleEditCinema = async (cinema) => {
    try {
      // Load full cinema data from API
      const result = await cinemaComplexService.getCinemaComplexById(cinema.complexId);
      if (result.success) {
        const cinemaData = result.data;
        setEditingCinema(cinema);
        setCinemaFormData({
          name: cinemaData.name,
          addressDescription: cinemaData.addressDescription || '',
          addressProvince: cinemaData.addressProvince || 'Hồ Chí Minh'
        });
        setShowCinemaModal(true);
      } else {
        showNotification(result.error || 'Không thể tải thông tin cụm rạp', 'error');
      }
    } catch {
      showNotification('Có lỗi xảy ra khi tải thông tin cụm rạp', 'error');
    }
  };

  const handleSaveCinema = async () => {
    if (!cinemaFormData.name || !cinemaFormData.addressDescription || !cinemaFormData.addressProvince) {
      showNotification('Vui lòng điền đầy đủ thông tin', 'error');
      return;
    }

    setLoading(true);
    try {
      const cinemaComplexData = {
        name: cinemaFormData.name.trim(),
        addressDescription: cinemaFormData.addressDescription.trim(),
        addressProvince: cinemaFormData.addressProvince
      };

      if (editingCinema) {
        // Update existing cinema
        const result = await cinemaComplexService.updateCinemaComplex(editingCinema.complexId, cinemaComplexData);

        if (result.success) {
          // Reload cinemas from API with rooms
          const loadResult = await cinemaComplexService.getAllCinemaComplexes();
          if (loadResult.success) {
            // Map backend data to frontend format
            let mappedCinemas = loadResult.data.map(item => ({
              complexId: item.complexId,
              name: item.name,
              address: item.fullAddress || `${item.addressDescription}, ${item.addressProvince}`,
              rooms: [] // Rooms will be loaded separately
            }));

            // Load rooms for each cinema complex
            const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');
            const roomsPromises = mappedCinemas.map(async (cinema) => {
              try {
                const roomsResult = await cinemaRoomService.getRoomsByComplexId(cinema.complexId);
                if (roomsResult.success && roomsResult.data) {
                  return {
                    ...cinema,
                    rooms: roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room))
                  };
                }
                return cinema;
              } catch (error) {
                console.error(`Error loading rooms for cinema ${cinema.complexId}:`, error);
                return cinema;
              }
            });

            mappedCinemas = await Promise.all(roomsPromises);

            setCinemas(mappedCinemas);
            if (onCinemasChange) {
              onCinemasChange(mappedCinemas);
            }
          }
          showNotification('Cập nhật cụm rạp thành công', 'success');
          setShowCinemaModal(false);
          setEditingCinema(null);
        } else {
          showNotification(result.error || 'Cập nhật cụm rạp thất bại', 'error');
        }
      } else {
        // Create new cinema
        const result = await cinemaComplexService.createCinemaComplex(cinemaComplexData);

        if (result.success) {
          // Reload cinemas from API with rooms
          const loadResult = await cinemaComplexService.getAllCinemaComplexes();
          if (loadResult.success) {
            // Map backend data to frontend format
            let mappedCinemas = loadResult.data.map(item => ({
              complexId: item.complexId,
              name: item.name,
              address: item.fullAddress || `${item.addressDescription}, ${item.addressProvince}`,
              rooms: [] // Rooms will be loaded separately
            }));

            // Load rooms for each cinema complex
            const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');
            const roomsPromises = mappedCinemas.map(async (cinema) => {
              try {
                const roomsResult = await cinemaRoomService.getRoomsByComplexId(cinema.complexId);
                if (roomsResult.success && roomsResult.data) {
                  return {
                    ...cinema,
                    rooms: roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room))
                  };
                }
                return cinema;
              } catch (error) {
                console.error(`Error loading rooms for cinema ${cinema.complexId}:`, error);
                return cinema;
              }
            });

            mappedCinemas = await Promise.all(roomsPromises);

            setCinemas(mappedCinemas);
            if (onCinemasChange) {
              onCinemasChange(mappedCinemas);
            }
          }
          showNotification('Thêm cụm rạp thành công', 'success');
          setShowCinemaModal(false);
          setEditingCinema(null);
        } else {
          showNotification(result.error || 'Thêm cụm rạp thất bại', 'error');
        }
      }
    } catch {
      showNotification('Có lỗi xảy ra khi lưu cụm rạp', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCinema = (complexId) => {
    const cinema = cinemas.find(c => c.complexId === complexId);
    setDeleteConfirm({ 
      type: 'cinema', 
      id: complexId, 
      name: cinema?.name || 'cụm rạp này',
      cinema: cinema
    });
  };

  const confirmDeleteCinema = async () => {
    if (!deleteConfirm || deleteConfirm.type !== 'cinema') return;

    setLoading(true);
    const complexId = deleteConfirm.id;
    try {
      const result = await cinemaComplexService.deleteCinemaComplex(complexId);

      if (result.success) {
        // Reload cinemas from API with rooms
        const loadResult = await cinemaComplexService.getAllCinemaComplexes();
        if (loadResult.success) {
          // Map backend data to frontend format
          let mappedCinemas = loadResult.data.map(item => ({
            complexId: item.complexId,
            name: item.name,
            address: item.fullAddress || `${item.addressDescription}, ${item.addressProvince}`,
            rooms: [] // Rooms will be loaded separately
          }));

          // Load rooms for each cinema complex
          const { default: cinemaRoomService } = await import('../../../services/cinemaRoomService');
          const roomsPromises = mappedCinemas.map(async (cinema) => {
            try {
              const roomsResult = await cinemaRoomService.getRoomsByComplexId(cinema.complexId);
              if (roomsResult.success && roomsResult.data) {
                return {
                  ...cinema,
                  rooms: roomsResult.data.map(room => cinemaRoomService.mapRoomFromBackend(room))
                };
              }
              return cinema;
            } catch (error) {
              console.error(`Error loading rooms for cinema ${cinema.complexId}:`, error);
              return cinema;
            }
          });

          mappedCinemas = await Promise.all(roomsPromises);

          setCinemas(mappedCinemas);
          if (onCinemasChange) {
            onCinemasChange(mappedCinemas);
          }
        }

        if (selectedCinema?.complexId === complexId) {
          setSelectedCinema(null);
          setSelectedRoom(null);
        }
        setDeleteConfirm(null);
        showNotification('Xóa cụm rạp thành công', 'success');
      } else {
        setDeleteConfirm(null); // Đóng modal khi xóa thất bại
        showNotification(result.error || 'Xóa cụm rạp thất bại', 'error');
      }
    } catch (error) {
      setDeleteConfirm(null); // Đóng modal khi có lỗi
      showNotification(error.message || 'Có lỗi xảy ra khi xóa cụm rạp', 'error');
    } finally {
      setLoading(false);
    }
  };


  return {
    handleAddCinema,
    handleEditCinema,
    handleSaveCinema,
    handleDeleteCinema,
    confirmDeleteCinema,
  };
}
