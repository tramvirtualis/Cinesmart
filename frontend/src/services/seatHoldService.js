import { authApi } from './apiClient';

/**
 * Giữ ghế bằng khóa database ở backend (bảng seat_holds).
 * Trạng thái ghế của người khác vẫn nhận realtime qua WebSocket /topic/seats.
 */
export const seatHoldService = {
  hold: async (showtimeId, seatId) => {
    try {
      await authApi.post('/seat-holds', { showtimeId, seatId });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message || `Không thể giữ ghế ${seatId}` };
    }
  },

  release: async (showtimeId, seatId) => {
    try {
      await authApi.delete('/seat-holds', { params: { showtimeId, seatId } });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
};

export default seatHoldService;
