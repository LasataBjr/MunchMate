import { Router } from "express";
import {
  getMyProfileController,
  updateMyProfileController,
  getAdminCustomersController,
  getAdminCustomerDetailsController,
} from "../controllers/customer.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Admin routes
router.get("/admin", requireAuth, requireRole("Admin"), getAdminCustomersController,);
router.get("/admin/:id", requireAuth, requireRole("Admin"), getAdminCustomerDetailsController,);

router.get("/me", requireAuth, requireRole("Customer"), getMyProfileController);
router.patch("/me", requireAuth, requireRole("Customer"), updateMyProfileController);

export default router;