import { adminOnly } from "../middleware/access.js";
import express from "express";

import { getAllUsers, getUserById, deleteUser } from "../controllers/userController.js";

const router = express.Router();
router.use(adminOnly);
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.delete("/:id", deleteUser);

export default router;
