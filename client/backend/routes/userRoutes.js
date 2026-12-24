import { adminOnly } from "../middleware/access.js";
import protect from "../middleware/authMiddleware.js";
import express from "express";

import { getAllUsers, getUserById, deleteUser } from "../controllers/userController.js";

const router = express.Router();

router.get("/me/rating", protect, (req, res) => {
  res.json({ rating: req.user.storeRating ?? null });
});

router.put("/me/rating", protect, async (req, res) => {
  const rating = req.body?.rating;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return res.status(400).json({ message: "Choose between one and five stars." });
  await req.user.updateOne({ storeRating: rating });
  res.json({ rating });
});

router.use(adminOnly);
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.delete("/:id", deleteUser);

export default router;
