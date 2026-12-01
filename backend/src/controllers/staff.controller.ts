
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";

import {
  getAllStaff,
  getStaffById,
  getStaffRoles,
  createStaff,
  updateStaff,
  updateStaffStatus,
} from "../services/staff.service.js";

import {
  createStaffSchema,
  updateStaffSchema,
  updateStaffStatusSchema,
} from "../validators/staff.validator.js";

// Shared ID validation.
function getValidStaffId(value: string | string[]): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

// Handle duplicate email errors.
function isDuplicateEmailError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "SQLITE_CONSTRAINT_UNIQUE"
  );
}

// GET /api/staff
export function getAllStaffController(_req: Request, res: Response) {
  try {
    const staff = getAllStaff();

    return res.status(200).json({
      success: true,
      count: staff.length,
      staff,
    });
  } catch (error) {
    console.error("Get staff error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff",
    });
  }
}

// GET /api/staff/roles
export function getStaffRolesController(_req: Request, res: Response) {
  try {
    const roles = getStaffRoles();

    return res.status(200).json({
      success: true,
      roles,
    });
  } catch (error) {
    console.error("Get staff roles error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff roles",
    });
  }
}

// GET /api/staff/:id
export function getStaffDetailsController(req: Request, res: Response) {
  try {
    const id = getValidStaffId(req.params.id);

    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = getStaffById(id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    return res.status(200).json({
      success: true,
      staff,
    });
  } catch (error) {
    console.error("Get staff details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff details",
    });
  }
}

// POST /api/staff
export async function createStaffController(req: Request, res: Response) {
  const validation = createStaffSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid staff details",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  const { name, email, password, role_id } = validation.data;

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const staffId = createStaff(
      name,
      email,
      passwordHash,
      role_id
    );

    const staff = getStaffById(staffId);

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully",
      staff,
    });
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      return res.status(409).json({
        success: false,
        message: "This email address is already in use",
      });
    }

    if (error instanceof Error && error.message === "STAFF_ROLE_INVALID") {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role selected",
      });
    }

    console.error("Create staff error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create staff account",
    });
  }
}

// PATCH /api/staff/:id
export async function updateStaffController(req: Request, res: Response) {
  const id = getValidStaffId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "Invalid staff ID",
    });
  }

  const validation = updateStaffSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid staff update details",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const existingStaff = getStaffById(id);

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    const { name, email, password, role_id } = validation.data;

    const passwordHash = password
      ? await bcrypt.hash(password, 12)
      : undefined;

    updateStaff(id, {
      name,
      email,
      role_id,
      passwordHash,
    });

    const staff = getStaffById(id);

    return res.status(200).json({
      success: true,
      message: "Staff account updated successfully",
      staff,
    });
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      return res.status(409).json({
        success: false,
        message: "This email address is already in use",
      });
    }

    if (error instanceof Error && error.message === "STAFF_ROLE_INVALID") {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role selected",
      });
    }

    if (error instanceof Error && error.message === "STAFF_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    console.error("Update staff error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update staff account",
    });
  }
}

// PATCH /api/staff/:id/status
export function updateStaffStatusController(req: Request, res: Response) {
  const id = getValidStaffId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "Invalid staff ID",
    });
  }

  const validation = updateStaffStatusSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid staff status",
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    updateStaffStatus(id, validation.data.is_active);

    const staff = getStaffById(id);

    return res.status(200).json({
      success: true,
      message: validation.data.is_active
        ? "Staff account activated successfully"
        : "Staff account deactivated successfully",
      staff,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STAFF_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    console.error("Update staff status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update staff status",
    });
  }
}
