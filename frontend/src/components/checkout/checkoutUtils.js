export const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

export const formatDiscountBadge = (voucher) => {
  // Handle both old format (discountValue) and new format (discount, discountPercent)
  const discountType = voucher.discountType || (voucher.discountPercent > 0 ? 'PERCENT' : 'AMOUNT');
  const discountValue = voucher.discountType === 'PERCENT'
    ? (voucher.discountValue || voucher.discountPercent || 0)
    : (voucher.discountValue || voucher.discount || 0);

  return discountType === 'PERCENT'
    ? `-${discountValue}%`
    : `-${formatCurrency(discountValue)}`;
};
