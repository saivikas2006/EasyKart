// Both the order summary and the server use the same rounding and coupon rules.
export function calculateTotals(subtotal, code = "") {
  const shippingCharge = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const gst = Math.round(subtotal * 0.18);
  const gross = subtotal + shippingCharge + gst;
  let discount = 0;
  if (code === "SAVE10") discount = Math.round(subtotal * 0.1);
  if (code === "EASY100" && subtotal >= 999) discount = 100;
  if (code === "WELCOME200") discount = Math.min(200, gross);
  return { subtotal, shippingCharge, gst, discount, totalAmount: gross - discount };
}
