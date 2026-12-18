
import type { RequestHandler } from "express";
import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { db } from "../database/connection.js";

export const requireAuth: RequestHandler = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const token = req.cookies?.token as string | undefined;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "number" ||
      typeof decoded.tokenVersion !== "number" ||
      typeof decoded.exp !== "number"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    const user = db.prepare(`
      SELECT
        users.id,
        users.name,
        users.email,
        users.customer_id,
        users.is_active,
        users.token_version,
        roles.name AS role
      FROM users
      JOIN roles ON users.role_id = roles.id
      WHERE users.id = ?
    `).get(decoded.userId) as
      | {
          id: number;
          name: string;
          email: string;
          customer_id: number | null;
          is_active: number;
          token_version: number;
          role: string;
        }
      | undefined;

    if (!user || user.is_active !== 1) {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable",
      });
    }

    // Check whether this JWT was issued before a session invalidation.
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const revoked = db.prepare("SELECT 1 FROM revoked_sessions WHERE token_hash = ?").get(tokenHash);
    if (decoded.tokenVersion !== user.token_version || revoked ||
        (env.NODE_ENV === "production" && user.role === "Admin" && decoded.mfa !== true)) {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please log in again.",
      });
    }

    res.locals.authSession = { tokenHash, expiresAt: decoded.exp };
    res.locals.authUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      customer_id: user.customer_id,
      role: user.role,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};
