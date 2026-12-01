
import type { Request, Response } from "express";
import { fileTypeFromFile } from "file-type";
import { unlink } from "node:fs/promises";
import path from "node:path";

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
  addMachineImages,
  setPrimaryMachineImage,
  deleteMachineImage,
} from "../services/machine.service.js";

import {
  createMachineSchema,
  updateMachineSchema,
  updateMachineStatusSchema,
  createMachineCategorySchema,
  updateMachineCategorySchema,
  updateMachineCategoryStatusSchema,
} from "../validators/machine.validator.js";

import { machineUploadDirectory } from "../config/machine-image-upload.js";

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

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

async function removeUploadedFiles(files: Express.Multer.File[]) {
  await Promise.all(
    files.map((file) =>
      unlink(file.path).catch((error) => {
        console.error("Failed to remove uploaded file:", error);
      }),
    ),
  );
}

export async function uploadMachineImagesController(
  req: Request,
  res: Response,
) {
  const files = (req.files ?? []) as Express.Multer.File[];

  try {
    const machineId = Number(req.params.id);

    if (!Number.isInteger(machineId) || machineId <= 0) {
      await removeUploadedFiles(files);

      return res.status(400).json({
        success: false,
        message: "Invalid machine ID",
      });
    }

    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image",
      });
    }

    // Verify the actual file contents, not only the browser MIME type.
    for (const file of files) {
      const detectedType = await fileTypeFromFile(file.path);

      if (
        !detectedType ||
        !allowedImageTypes.has(detectedType.mime) ||
        detectedType.mime !== file.mimetype
      ) {
        await removeUploadedFiles(files);

        return res.status(400).json({
          success: false,
          message: "One or more files are not valid JPEG, PNG or WebP images",
        });
      }
    }

    const imagePaths = files.map(
      (file) => `/uploads/machines/${file.filename}`,
    );

    const images = addMachineImages(machineId, imagePaths);

    return res.status(201).json({
      success: true,
      message: "Machine images uploaded successfully",
      images,
    });
  } catch (error) {
    await removeUploadedFiles(files);

    if (error instanceof Error && error.message === "MACHINE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Machine not found",
      });
    }

    if (
      error instanceof Error &&
      error.message === "MAX_MACHINE_IMAGES_EXCEEDED"
    ) {
      return res.status(400).json({
        success: false,
        message: "A machine can have a maximum of 8 images",
      });
    }

    console.error("Upload machine images error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload machine images",
    });
  }
}

export function setPrimaryMachineImageController(
  req: Request,
  res: Response,
) {
  try {
    const machineId = Number(req.params.id);
    const imageId = Number(req.params.imageId);

    if (
      !Number.isInteger(machineId) || machineId <= 0 ||
      !Number.isInteger(imageId) || imageId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine or image ID",
      });
    }

    const images = setPrimaryMachineImage(machineId, imageId);

    return res.status(200).json({
      success: true,
      message: "Primary image updated successfully",
      images,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "MACHINE_IMAGE_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Machine image not found",
      });
    }

    console.error("Set primary machine image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update primary image",
    });
  }
}

export async function deleteMachineImageController(
  req: Request,
  res: Response,
) {
  try {
    const machineId = Number(req.params.id);
    const imageId = Number(req.params.imageId);

    if (
      !Number.isInteger(machineId) || machineId <= 0 ||
      !Number.isInteger(imageId) || imageId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid machine or image ID",
      });
    }

    // Delete the database record first.
    const imagePath = deleteMachineImage(machineId, imageId);

    // Then remove the corresponding physical file.
    const filename = path.basename(imagePath);
    const absolutePath = path.join(machineUploadDirectory, filename);

    try {
      await unlink(absolutePath);
    } catch (error) {
      // A missing file should not undo a successful database deletion.
      console.error("Failed to remove deleted machine image file:", error);
    }

    return res.status(200).json({
      success: true,
      message: "Machine image deleted successfully",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "MACHINE_IMAGE_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Machine image not found",
      });
    }

    console.error("Delete machine image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete machine image",
    });
  }
}