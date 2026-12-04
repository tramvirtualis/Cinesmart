
export default function useCheckoutPricing({ cartData, bookingData, selectedVoucher, setSelectedVoucher }) {
  const getSubtotal = () => {
    const foodTotal = cartData?.totalAmount || 0;
    const ticketTotal = bookingData?.totalPrice || 0;
    return foodTotal + ticketTotal;
  };

  const calculateDiscount = (voucher, subtotal) => {
    if (!voucher || subtotal < (voucher.minOrder || voucher.minOrderAmount || 0)) {
      return 0;
    }

    // Handle both old format (discountValue) and new format (discount, discountPercent)
    const discountType = voucher.discountType || (voucher.discountPercent > 0 ? 'PERCENT' : 'AMOUNT');

    if (discountType === 'PERCENT') {
      const discountPercent = voucher.discountValue || voucher.discountPercent || 0;
      const discount = (subtotal * discountPercent) / 100;
      const maxDiscount = voucher.maxDiscount || voucher.maxDiscountAmount || Infinity;
      return Math.min(discount, maxDiscount);
    } else {
      const discountAmount = voucher.discountValue || voucher.discount || 0;
      return Math.min(discountAmount, subtotal);
    }
  };

  const getDiscountAmount = () => {
    if (!selectedVoucher) return 0;
    return calculateDiscount(selectedVoucher, getSubtotal());
  };

  const getTotalAmount = () => {
    const subtotal = getSubtotal();
    const discount = getDiscountAmount();
    return Math.max(0, subtotal - discount);
  };

  const getCashbackInfo = () => {
    const userDataStr = localStorage.getItem('user');
    if (!userDataStr) return null;

    try {
      const user = JSON.parse(userDataStr);
      const tier = user.tier || 'MEMBER';

      if (tier === 'MEMBER') return null;

      let ticketRate = 0;
      let foodRate = 0;

      if (tier === 'SILVER') { ticketRate = 0.05; foodRate = 0.03; }
      else if (tier === 'GOLD') { ticketRate = 0.07; foodRate = 0.04; }
      else if (tier === 'PLATINUM') { ticketRate = 0.10; foodRate = 0.05; }

      if (ticketRate === 0 && foodRate === 0) return null;

      const subtotal = getSubtotal();
      const totalAmount = getTotalAmount();

      if (subtotal <= 0 || totalAmount <= 0) return null;

      const discountRatio = totalAmount / subtotal;
      const ticketTotal = (bookingData?.totalPrice || 0) * discountRatio;
      const foodTotal = (cartData?.totalAmount || 0) * discountRatio;

      const cashback = Math.round(ticketTotal * ticketRate + foodTotal * foodRate);
      return cashback > 0 ? { amount: cashback, tier } : null;
    } catch {
      return null;
    }
  };

  const handleVoucherSelect = (voucher) => {
    if (selectedVoucher?.voucherId === voucher.voucherId) {
      setSelectedVoucher(null);
    } else {
      setSelectedVoucher(voucher);
    }
  };


  return {
    getSubtotal,
    getDiscountAmount,
    getTotalAmount,
    getCashbackInfo,
    handleVoucherSelect,
  };
}
