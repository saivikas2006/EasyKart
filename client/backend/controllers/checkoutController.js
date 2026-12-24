import { randomUUID } from "node:crypto";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/product.js";
import { calculateTotals } from "../utils/pricing.js";

export const checkout = async (req, res) => {
  const user = req.user._id;
  const { shippingAddress: address, paymentMethod, coupon } = req.body;
  const reject = (message) => res.status(400).json({ success: false, message });
  if (!["COD", "RAZORPAY"].includes(paymentMethod)) {
    return reject("Select a payment method");
  }
  const shippingAddress = {
    fullName: address?.fullName,
    mobile: address?.mobile,
    addressLine1: address?.addressLine1 || [address?.houseNo, address?.area].filter(Boolean).join(", "),
    addressLine2: address?.addressLine2 || address?.landmark || "",
    city: address?.city,
    state: address?.state,
    pincode: address?.pincode,
  };
  const required = ["fullName", "mobile", "addressLine1", "city", "state", "pincode"];
  if (required.some((key) => !String(shippingAddress[key] ?? "").trim())) {
    return reject("Please select a complete delivery address");
  }

  const { reviewedItems: reviewed, buyNow = false } = req.body;
  if (typeof buyNow !== "boolean") return reject("Invalid checkout mode");
  let cart;
  if (buyNow) {
    if (!Array.isArray(reviewed) || reviewed.length !== 1 || typeof reviewed[0]?.id !== "string")
      return reject("Select one product for Buy Now");
    const { id, quantity } = reviewed[0];
    cart = [{ product: await Product.findById(id), quantity }];
  } else {
    cart = await Cart.find({ user }).populate("product");
  }
  if (!cart.length) return reject("Cart is empty");
  if (
    cart.some(
      ({ product, quantity }) =>
        !product?.isActive || product.stock < quantity || !Number.isSafeInteger(quantity) || quantity < 1,
    )
  ) {
    return reject("An item is unavailable. Please update your cart.");
  }

  if (
    reviewed !== undefined &&
    (!Array.isArray(reviewed) ||
      reviewed.length !== cart.length ||
      !cart.every(({ product, quantity }) =>
        reviewed.some(
          (item) =>
            item?.id === String(product._id) && item.quantity === quantity && item.price === product.price,
        ),
      ))
  ) {
    return reject("The items changed. Refresh and review them before ordering.");
  }

  const items = cart.map(({ product, quantity }) => ({
    product: product._id,
    price: product.price,
    quantity,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const code = coupon?.code || "";
  const totals = calculateTotals(subtotal, code);
  if (code && !totals.discount) return reject("This coupon does not apply to your order");
  if (code === "WELCOME200" && (await Order.exists({ user }))) {
    return reject("WELCOME200 is for first orders only. Please remove the coupon.");
  }
  if (req.body.totalAmount != null && req.body.totalAmount !== totals.totalAmount) {
    return reject("The cart total changed. Please review your cart.");
  }

  const order = await Order.create({
    user,
    items,
    shippingAddress,
    paymentMethod,
    orderNumber: "EK" + randomUUID().slice(0, 8).toUpperCase(),
    coupon: { code, amount: totals.discount },
    ...totals,
    estimatedDelivery: new Date(Date.now() + 5 * 86400000),
  });
  if (!buyNow) await Cart.deleteMany({ user, _id: { $in: cart.map((item) => item._id) } });
  res.status(201).json({ success: true, message: "Order placed successfully", order });
};
