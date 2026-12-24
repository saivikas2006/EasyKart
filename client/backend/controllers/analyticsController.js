import Product from "../models/product.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

export const getAnalytics = async (req, res) => {
  const totalProducts = await Product.countDocuments();
  const totalOrders = await Order.countDocuments();
  const totalCustomers = await User.countDocuments();

  const orders = await Order.find();

  const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("user", "name email");

  res.json({ success: true, totalProducts, totalOrders, totalCustomers, totalRevenue, recentOrders });
};
