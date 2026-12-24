import { ownAccount } from "../middleware/access.js";
import protect from "../middleware/authMiddleware.js";
import express from "express";

import {
  addToCart,
  getCart,
  removeCartItem,
  updateCartQuantity,
} from "../controllers/cartController.js";

const router = express.Router();
router.use(protect);
router.post("/", addToCart);
router.get("/:userId", ownAccount, getCart);
router.put("/:id", updateCartQuantity);
router.delete("/:id", removeCartItem);

export default router;
