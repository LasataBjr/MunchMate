
import { Router } from "express";
import {
  getCategories,
  getAllMachineCategoriesController,
  createMachineCategoryController,
  updateMachineCategoryController,
  updateMachineCategoryStatusController,
  getMachines,
  getMachineDetails,
  getAllMachinesController,
  getAdminMachineDetailsController,
  createMachineController,
  updateMachineController,
  updateMachineStatusController,
} from "../controllers/machine.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Public Routes
router.get("/categories", getCategories);
router.get("/", getMachines);

// Admin category routes
router.get("/admin/categories", requireAuth,requireRole("Admin"),
  getAllMachineCategoriesController,
);

router.post("/categories", requireAuth, requireRole("Admin"),
  createMachineCategoryController,
);

router.put("/categories/:id", requireAuth, requireRole("Admin"),
  updateMachineCategoryController,
);

router.patch("/categories/:id/status", requireAuth, requireRole("Admin"),
  updateMachineCategoryStatusController,
);

// Admin only: retrieve all machine models, including inactive ones.
router.get("/admin", requireAuth, requireRole("Admin"), getAllMachinesController);
// retrieve one machine model, including inactive models.
router.get("/admin/:id", requireAuth, requireRole("Admin"), getAdminMachineDetailsController);

router.get("/:id", getMachineDetails);


// Protected Routes (Admin Only)
router.post( "/", requireAuth, requireRole("Admin"), createMachineController);
router.put("/:id", requireAuth, requireRole("Admin"), updateMachineController);
router.patch("/:id/status", requireAuth, requireRole("Admin"), updateMachineStatusController);

export default router;
