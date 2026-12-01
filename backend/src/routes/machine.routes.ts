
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
  uploadMachineImagesController,
  setPrimaryMachineImageController,
  deleteMachineImageController,
} from "../controllers/machine.controller.js";

import { uploadMachineImages } from "../config/machine-image-upload.js";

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

router.post("/:id/images", requireAuth, requireRole("Admin"),
  uploadMachineImages.array("images", 8),
  uploadMachineImagesController );
router.patch("/:id/images/:imageId/primary",
  requireAuth, requireRole("Admin"), setPrimaryMachineImageController,
);
router.delete("/:id/images/:imageId", requireAuth,
  requireRole("Admin"), deleteMachineImageController,
);

router.get("/:id", getMachineDetails);


// Protected Routes (Admin Only)
router.post( "/", requireAuth, requireRole("Admin"), createMachineController);
router.put("/:id", requireAuth, requireRole("Admin"), updateMachineController);
router.patch("/:id/status", requireAuth, requireRole("Admin"), updateMachineStatusController);

export default router;
