import { checkout } from "../controllers/checkoutController.js";
import { adminOnly, ownAccount } from "../middleware/access.js";
import protect from "../middleware/authMiddleware.js";
import express from "express";

import {
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/orderController.js";
const router = express.Router();
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Orders API Working ✅",
  });
});
router.post("/", protect, checkout);
router.get("/admin/all", adminOnly, getAllOrders);
router.put("/admin/:id", adminOnly, updateOrderStatus);
router.delete("/admin/:id", adminOnly, deleteOrder);
router.get("/user/:userId", protect, ownAccount, getUserOrders);
router.get("/:id", protect, getOrderById);

export default router;
