export default function calculateTotals(items, discountPercent = 0, taxRate = 0) {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0);
  const discountAmount = (subtotal * (Number(discountPercent) || 0)) / 100;
  const taxAmount = ((subtotal - discountAmount) * (Number(taxRate) || 0)) / 100;
  return { subtotal, discountAmount, taxAmount, total: subtotal - discountAmount + taxAmount };
}
