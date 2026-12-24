/**
 * Calculate a percentage of a Rupiah amount, rounded to whole Rupiah.
 * @param {number} amount - Base amount
 * @param {number} percent - Percentage
 * @returns {number} Rounded amount
 */
export const calculatePercentAmount = (amount: number, percent: number): number => Math.round((amount * percent) / 100) || 0; // `|| 0` turns -0 into 0

/**
 * Calculate PPN from the subtotal after discount. The service fee is not taxed.
 * @param {number} subtotal - Subtotal before discount
 * @param {number} discountPercent - Discount percentage
 * @param {number} ppnPercent - PPN percentage
 * @returns {number} PPN amount
 */
export const calculatePpnAmount = (subtotal: number, discountPercent: number, ppnPercent: number): number =>
  calculatePercentAmount(subtotal - calculatePercentAmount(subtotal, discountPercent), ppnPercent);

/**
 * Calculate the grand total before down payment: subtotal minus discount, plus PPN and service fee.
 * @param {number} subtotal - Subtotal before discount
 * @param {number} discountPercent - Discount percentage
 * @param {number} ppnPercent - PPN percentage
 * @param {number} serviceFee - Service fee
 * @returns {number} Grand total before down payment
 */
export const calculateGrandTotal = (subtotal: number, discountPercent: number, ppnPercent: number, serviceFee: number): number =>
  subtotal - calculatePercentAmount(subtotal, discountPercent) + calculatePpnAmount(subtotal, discountPercent, ppnPercent) + serviceFee;
