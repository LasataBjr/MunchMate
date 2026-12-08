
import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

import {
  registerNotificationTokenController,
  unregisterNotificationTokenController,
} from "../controllers/notifications.controller.js";

const router = Router();

// Only authenticated Admin users can manage notification devices.
router.use(requireAuth, requireRole("Admin"));

router.post("/register", registerNotificationTokenController);

router.delete("/unregister", unregisterNotificationTokenController);

export default router;
