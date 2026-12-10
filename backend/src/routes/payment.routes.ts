
import { Router } from "express";
import {
  checkFonepayPaymentStatusController,
  getAdminPaymentsController,
  getCustomerPaymentsController,
  initiatePaymentController,
  initiateFonepayPaymentController,
  getCustomerPaymentQrController,
  simulatePaymentController,
} from "../controllers/payment.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

// Admin-only payment history
router.get("/admin", requireAuth, requireRole("Admin"), getAdminPaymentsController);

const developmentOnly: import("express").RequestHandler = (_req, res, next) => {
  if (process.env.NODE_ENV === "development") return next();
  return res.status(404).json({ success: false, message: "Not found" });
};

// Customer-only simulator initiation.
router.post("/orders/:orderId/initiate", developmentOnly, requireAuth, requireRole("Customer"), initiatePaymentController);

// Customer-only payment history
router.get("/my", requireAuth, requireRole("Customer"), getCustomerPaymentsController);
// Customer-only Fonepay Dynamic QR initiation
router.post("/orders/:orderId/fonepay", requireAuth, requireRole("Customer"), initiateFonepayPaymentController);

// Customer-only Fonepay status verification.
router.post("/:paymentId/check-status", requireAuth, requireRole("Customer"), checkFonepayPaymentStatusController);

// Customer-only retrieval of an existing Fonepay QR
router.get("/:paymentId/qr", requireAuth, requireRole("Customer"), getCustomerPaymentQrController);

// Development-only simulator so it is not applicable to production
router.post("/:paymentId/simulate", developmentOnly,
  requireAuth, requireRole("Customer"), simulatePaymentController
);

export default router;
