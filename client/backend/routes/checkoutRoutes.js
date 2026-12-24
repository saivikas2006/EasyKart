import protect from "../middleware/authMiddleware.js";
import express from "express";
import { checkout } from "../controllers/checkoutController.js";

const router = express.Router();
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Checkout API Working ✅",
  });
});
router.use(protect);
router.post("/", checkout);

export default router;
