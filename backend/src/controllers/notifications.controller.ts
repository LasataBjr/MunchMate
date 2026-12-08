
import type { RequestHandler } from "express";
import {
  registerNotificationToken,
  unregisterNotificationToken,
} from "../services/notifications.service.js";

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

function getTokenFromBody(body: unknown): string | null {
  if (
    typeof body !== "object" ||
    body === null ||
    !("token" in body)
  ) {
    return null;
  }

  const token = body.token;

  if (
    typeof token !== "string" ||
    token.trim().length === 0 ||
    token.length > 4096
  ) {
    return null;
  }

  return token.trim();
}

export const registerNotificationTokenController: RequestHandler = (
  req,
  res,
  next
) => {
  try {
    const user = res.locals.authUser as AuthUser;
    const token = getTokenFromBody(req.body);

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "A valid notification token is required",
      });
    }

    registerNotificationToken({
      userId: user.id,
      token,
    });

    return res.status(200).json({
      success: true,
      message: "Notification device registered successfully",
    });
  } catch (error) {
    return next(error);
  }
};

export const unregisterNotificationTokenController: RequestHandler = (
  req,
  res,
  next
) => {
  try {
    const user = res.locals.authUser as AuthUser;
    const token = getTokenFromBody(req.body);

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "A valid notification token is required",
      });
    }

    unregisterNotificationToken({
      userId: user.id,
      token,
    });

    return res.status(200).json({
      success: true,
      message: "Notification device unregistered successfully",
    });
  } catch (error) {
    return next(error);
  }
};
