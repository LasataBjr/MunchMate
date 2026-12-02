import { Router } from "express";
import {
  getSettingsController,
  updateSettingsController,
  getPublicBusinessSettingsController,
} from "../controllers/settings.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Public business information
router.get("/public", getPublicBusinessSettingsController);

// All remaining settings endpoints are Admin-only
router.use(requireAuth, requireRole("Admin"));

router.get("/", getSettingsController);
router.put("/", updateSettingsController);

export default router;