
import { Router } from "express";

import {
  createDeliveryController,
  assignDeliveryItemsController,
  dispatchDeliveryController,
  markDeliveryItemDeliveredController,
  getDeliveriesController,
  getDeliveryByIdController,
  updateDeliveryScheduleController,
  getMyDeliveriesController,
  getMyDeliveryByIdController,
  getAvailableDeliveryReservationsController,
} from "../controllers/delivery.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Customer-only routes
router.get("/my", requireAuth, requireRole("Customer"), getMyDeliveriesController);

router.get("/my/:id", requireAuth, requireRole("Customer"), getMyDeliveryByIdController);

// Admin-only routes
router.post("/", requireAuth, requireRole("Admin"), createDeliveryController);

router.post("/:id/items", requireAuth, requireRole("Admin"), assignDeliveryItemsController);

router.patch("/:id/dispatch", requireAuth, requireRole("Admin"), dispatchDeliveryController);

router.patch("/items/:itemId/delivered", requireAuth, requireRole("Admin"), markDeliveryItemDeliveredController);

router.get("/", requireAuth, requireRole("Admin"), getDeliveriesController);

router.get("/:id", requireAuth, requireRole("Admin"), getDeliveryByIdController);

router.patch("/:id/schedule", requireAuth, requireRole("Admin"), updateDeliveryScheduleController);

router.get(
  "/orders/:orderId/available-reservations",
  requireAuth,
  requireRole("Admin"),
  getAvailableDeliveryReservationsController
);

export default router;
