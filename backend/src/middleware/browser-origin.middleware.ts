import type { RequestHandler } from "express";
import { env } from "../config/env.js";

const configuredOrigin = env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : undefined;

export const allowBrowserWrite: RequestHandler = (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();

  const origin = req.get("origin");
  if (origin) {
    const requestOrigin = URL.parse(origin);
    const sameHost = requestOrigin && requestOrigin.host === req.get("host") &&
      (requestOrigin.protocol === "https:" || (env.NODE_ENV !== "production" && requestOrigin.protocol === "http:"));
    if (origin === configuredOrigin || sameHost) return next();
  } else if (req.get("sec-fetch-site") !== "cross-site" && req.get("sec-fetch-site") !== "same-site") {
    // CLI requests can omit these browser headers.
    return next();
  }

  return res.status(403).json({ success: false, message: "Request origin is not allowed" });
};
