
import { Router } from "express";

import {
  getAllStaffController,
  getStaffRolesController,
  getStaffDetailsController,
  createStaffController,
  updateStaffController,
  updateStaffStatusController,
} from "../controllers/staff.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Every staff management endpoint requires an authenticated Admin.
router.use(requireAuth, requireRole("Admin"));

router.get("/", getAllStaffController);
router.get("/roles", getStaffRolesController);
router.get("/:id", getStaffDetailsController);

router.post("/", createStaffController);

router.patch("/:id", updateStaffController);
router.patch("/:id/status", updateStaffStatusController);

export default router;
