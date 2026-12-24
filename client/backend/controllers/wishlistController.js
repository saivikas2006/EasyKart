import Product from "../models/product.js";
import Wishlist from "../models/Wishlist.js";

export const addToWishlist = async (req, res) => {
  const { productId } = req.body;
  const userId = req.user._id;
  if (!(await Product.exists({ _id: productId, isActive: true }))) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  const existing = await Wishlist.findOne({
    user: userId,
    product: productId,
  });

  if (existing) {
    return res.json({ success: true, message: "Already in wishlist" });
  }

  const wishlist = await Wishlist.create({
    user: userId,
    product: productId,
  });

  res.status(201).json({ success: true, message: "Added to Wishlist", wishlist });
};

export const getWishlist = async (req, res) => {
  const wishlist = await Wishlist.find({
    user: req.user._id,
  }).populate("product");

  res.json({ success: true, wishlist: wishlist.filter((item) => item.product) });
};

export const removeWishlist = async (req, res) => {
  const item = await Wishlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ success: false, message: "Wishlist item not found" });

  res.json({ success: true, message: "Removed from Wishlist" });
};
