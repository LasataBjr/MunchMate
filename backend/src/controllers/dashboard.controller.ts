
import type { Request, Response } from "express";
import { getAdminDashboard } from "../services/dashboard.service.js";

export function getAdminDashboardController(
  _req: Request,
  res: Response
) {
  try {
    const dashboard = getAdminDashboard();

    res.json({
      success: true,
      dashboard,
    });
  } catch (error) {
    console.error("Get admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard data",
    });
  }
}
