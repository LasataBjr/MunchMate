
import type { Request, Response } from "express";
import {
  getMachineCategories,
  getAllMachineCategories,
  createMachineCategory,
  updateMachineCategory,
  updateMachineCategoryStatus,
  getActiveMachines,
  getAllMachines,
  getMachineById,
  getAdminMachineById,
  createMachine,
  updateMachine,
  updateMachineStatus,
} from "../services/machine.service.js";

import {
  createMachineSchema,
  updateMachineSchema,
  updateMachineStatusSchema,
  createMachineCategorySchema,
  updateMachineCategorySchema,
  updateMachineCategoryStatusSchema,
} from "../validators/machine.validator.js";

// Provides a list of all machine categories, including their details.
export function getCategories(req: Request, res: Response) {
  try {
    const categories = getMachineCategories();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get machine categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve machine categories",
    });
  }
}

// Admin: get all categories.
export function getAllMachineCategoriesController(req: Request, res: Response,) {
  try {
    const categories = getAllMachineCategories();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get admin categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve categories",
    });
  }
}

// Admin: create a category.
export function createMachineCategoryController(req: Request, res: Response,) {
  try {
    const validation = createMachineCategorySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const category = createMachineCategory(validation.data);

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
    }

    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
}

// Admin: update a category
export function updateMachineCategoryController(
  req: Request,
  res: Response,
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const validation = updateMachineCategorySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const category = updateMachineCategory(id, validation.data);

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "CATEGORY_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
    }

    console.error("Update category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
}

// Admin: activate or deactivate a category
export function updateMachineCategoryStatusController(
  req: Request,
  res: Response,
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const validation = updateMachineCategoryStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const category = updateMachineCategoryStatus(
      id,
      validation.data.is_active,
    );

    return res.status(200).json({
      success: true,
      message: validation.data.is_active
        ? "Category activated successfully"
        : "Category deactivated successfully",
      category,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "CATEGORY_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    console.error("Update category status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update category status",
    });
  }
}

// Provides a list of all active machines, including their details and associated category information.
export function getMachines(req: Request, res: Response) {
  try {
    const machines = getActiveMachines();

    return res.status(200).json({
      success: true,
      count: machines.length,
      machines,
    });
  } catch (error) {
    console.error("Get machines error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve machines",
    });
  }
}

// Provides all machine models for admin management, including inactive models.
export function getAllMachinesController(req: Request, res: Response) {
  try {
    const machines = getAllMachines();

    return res.status(200).json({
      success: true,
      count: machines.length,
      machines,
    });
  } catch (error) {
    console.error("Get all machines error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve machine models",
    });
  }
}

// Provides details of a specific machine by its ID, including its associated category information.
export function getMachineDetails(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine ID",
      });
    }

    const machine = getMachineById(id);

    if (!machine) {
      return res.status(404).json({
        success: false,
        message: "Machine not found",
      });
    }

    return res.status(200).json({
      success: true,
      machine,
    });
  } catch (error) {
    console.error("Get machine details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve machine details",
    });
  }
}

// Retrieves a machine model for admin editing, including inactive models.
export function getAdminMachineDetailsController(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine ID",
      });
    }

    const machine = getAdminMachineById(id);

    if (!machine) {
      return res.status(404).json({
        success: false,
        message: "Machine not found",
      });
    }

    return res.status(200).json({
      success: true,
      machine,
    });
  } catch (error) {
    console.error("Get admin machine details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve machine details",
    });
  }
}

export function createMachineController(req: Request, res: Response) {
  try {
    // Validate incoming request data
    const validation = createMachineSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // Create machine in the database
    const machine = createMachine(validation.data);

    return res.status(201).json({
      success: true,
      message: "Machine created successfully",
      machine,
    });
  } catch (error) {
    // Category does not exist
    if (error instanceof Error && error.message === "CATEGORY_NOT_FOUND") {
      return res.status(400).json({
        success: false,
        message: "Selected machine category does not exist",
      });
    }

    // Duplicate model number or slug
    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return res.status(409).json({
        success: false,
        message: "Machine model number or slug already exists",
      });
    }

    console.error("Create machine error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create machine",
    });
  }
}

// Updates an existing machine
export function updateMachineController(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    // Validate machine ID.
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine ID",
      });
    }

    // Validate request body.
    const validation = updateMachineSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // Update machine.
    const machine = updateMachine(id, validation.data);

    return res.status(200).json({
      success: true,
      message: "Machine updated successfully",
      machine,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MACHINE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Machine not found",
      });
    }

    if (error instanceof Error && error.message === "CATEGORY_NOT_FOUND") {
      return res.status(400).json({
        success: false,
        message: "Selected machine category does not exist",
      });
    }

    if (
      error instanceof Error &&
      error.message.includes("UNIQUE constraint failed")
    ) {
      return res.status(409).json({
        success: false,
        message: "Machine model number or slug already exists",
      });
    }

    console.error("Update machine error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update machine",
    });
  }
}

// Activates or deactivates an existing machine
export function updateMachineStatusController(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    // Validate machine ID.
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine ID",
      });
    }

    // Validate status data.
    const validation = updateMachineStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // Update machine status.
    const machine = updateMachineStatus(id, validation.data.is_active);

    return res.status(200).json({
      success: true,
      message: validation.data.is_active
        ? "Machine activated successfully"
        : "Machine deactivated successfully",
      machine,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MACHINE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Machine not found",
      });
    }

    console.error("Update machine status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update machine status",
    });
  }
}