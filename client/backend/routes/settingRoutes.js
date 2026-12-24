import { adminOnly } from "../middleware/access.js";
import express from "express";
import { getSettings, updateSettings } from "../controllers/settingController.js";

const router = express.Router();
router.use(adminOnly);
router.get("/", getSettings);
router.put("/", updateSettings);

export default router;
