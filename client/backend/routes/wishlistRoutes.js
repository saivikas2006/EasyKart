import { ownAccount } from "../middleware/access.js";
import protect from "../middleware/authMiddleware.js";
import express from "express";

import { addToWishlist, getWishlist, removeWishlist } from "../controllers/wishlistController.js";

const router = express.Router();
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Wishlist API Working ✅",
  });
});
router.use(protect);
router.post("/", addToWishlist);
router.get("/:userId", ownAccount, getWishlist);
router.delete("/:id", removeWishlist);

export default router;
