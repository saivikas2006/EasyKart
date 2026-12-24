import Cart from "../models/Cart.js";
import Product from "../models/product.js";

function validQuantity(value) {
  return Number.isSafeInteger(value) && value > 0;
}

export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId || !validQuantity(quantity)) {
    return res
      .status(400)
      .json({ success: false, message: "Choose a product and a positive quantity" });
  }
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });

  const filter = { user: req.user._id, product: productId };
  const existing = await Cart.findOne(filter);
  if ((existing?.quantity ?? 0) + quantity > product.stock) {
    return res.status(400).json({ success: false, message: "Not enough stock" });
  }
  const cart = await Cart.findOneAndUpdate(filter, { $inc: { quantity } }, { upsert: true, new: true });
  res.status(existing ? 200 : 201).json({ success: true, cart });
};

export const getCart = async (req, res) => {
  const cart = await Cart.find({ user: req.user._id }).populate("product");
  res.json({ success: true, cart });
};

export const updateCartQuantity = async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ _id: req.params.id, user: req.user._id }).populate("product");
  if (!cart) return res.status(404).json({ success: false, message: "Cart item not found" });
  if (!validQuantity(quantity) || !cart.product?.isActive || quantity > cart.product.stock) {
    return res.status(400).json({ success: false, message: "This quantity is unavailable" });
  }
  cart.quantity = quantity;
  await cart.save();
  res.json({ success: true, cart });
};

export const removeCartItem = async (req, res) => {
  const cart = await Cart.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: "Cart item not found" });
  res.json({ success: true, message: "Item removed" });
};
