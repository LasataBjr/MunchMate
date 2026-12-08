
import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

import { createContactMessageController } from "../controllers/contact.controller.js";

import {
  getAllContactMessagesController,
  getContactMessageByIdController,
  updateContactMessageStatusController,
} from "../controllers/contact.controller.js";

const router = Router();

router.post("/", requireAuth, requireRole("Customer"), createContactMessageController);

// Admin-only contact management.
router.get("/admin", requireAuth, requireRole("Admin"), getAllContactMessagesController);

router.get("/admin/:id", requireAuth, requireRole("Admin"), getContactMessageByIdController);

router.patch("/admin/:id/status", requireAuth, requireRole("Admin"), updateContactMessageStatusController);

export default router;
