
import type { Request, Response } from "express";
import { updateSettingsSchema } from "../validators/settings.validator.js";
import {
  getSystemSettings,
  updateSystemSettings,
} from "../services/settings.service.js";

export function getSettingsController(
  req: Request,
  res: Response
) {
  try {
    return res.json({
      success: true,
      settings: getSystemSettings(),
    });
  } catch (error) {
    console.error("Get settings failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve settings",
    });
  }
}

export function getPublicBusinessSettingsController(
  req: Request,
  res: Response
) {
  try {
    const settings = getSystemSettings();

    return res.json({
      success: true,
      business: {
        business_name: settings.business_name,
        business_email: settings.business_email,
        business_phone: settings.business_phone,
        business_address: settings.business_address,
      },
    });
  } catch (error) {
    console.error("Get public business settings failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve business information",
    });
  }
}

export function updateSettingsController(
  req: Request,
  res: Response
) {
  const validation = updateSettingsSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid settings",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const adminUserId = res.locals.authUser.id as number;

    const settings = updateSystemSettings(
      validation.data,
      adminUserId
    );

    return res.json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Update settings failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update settings",
    });
  }
}
