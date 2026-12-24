import { adminOnly } from "../middleware/access.js";
import express from "express";
import { getAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();
router.use(adminOnly);
router.get("/", getAnalytics);

export default router;
