
import { Router } from "express";
import { getAdminDashboardController } from "../controllers/dashboard.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Admin-only dashboard
router.get(
  "/admin",
  requireAuth,
  requireRole("Admin"),
  getAdminDashboardController
);

export default router;
