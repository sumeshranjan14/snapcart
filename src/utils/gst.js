// GST rates by product category (standard Indian GST slabs)
export const GST_RATES = {
  grocery: 0,       // 0% - essential food
  snacks: 0.05,     // 5%
  beverages: 0.12,  // 12%
  cosmetics: 0.18,  // 18%
  electronics: 0.18,
  default: 0.12
};

export function calculateGST(price, category) {
  const rate = GST_RATES[category] || GST_RATES.default;
  const gstAmount = price * rate;
  const totalPrice = price + gstAmount;
  return {
    basePrice: price,
    gstRate: rate * 100,
    gstAmount: gstAmount.toFixed(2),
    totalPrice: totalPrice.toFixed(2)
  };
}