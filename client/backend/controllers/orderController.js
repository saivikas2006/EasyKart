import Order from "../models/Order.js";

export const getUserOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("items.product")
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
};

export const getOrderById = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate(
    "items.product",
  );

  if (!order) {
    return res.status(404).json({ success: false, message: "Order Not Found" });
  }

  res.json({ success: true, order });
};

export const getAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email mobile")
    .populate("items.product")
    .sort({ createdAt: -1 });

  res.json({ success: true, count: orders.length, orders });
};

export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  if (!Order.schema.path("orderStatus").enumValues.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid order status" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      orderStatus: status,
    },
    {
      new: true,
    },
  );

  if (!order) {
    return res.status(404).json({ success: false, message: "Order Not Found" });
  }

  res.json({ success: true, message: "Status Updated", order });
};

export const deleteOrder = async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: "Order Not Found" });
  }

  res.json({ success: true, message: "Order Deleted Successfully" });
};
