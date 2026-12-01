import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

// backend/public/uploads/machines
export const machineUploadDirectory = path.resolve(
  currentDirectory,
  "../../public/uploads/machines",
);

mkdirSync(machineUploadDirectory, { recursive: true });

export const MAX_MACHINE_IMAGES = 8;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const allowedMimeTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, machineUploadDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = allowedMimeTypes[file.mimetype];

    if (!extension) {
      return callback(new Error("UNSUPPORTED_IMAGE_TYPE"), "");
    }

    callback(null, `${randomUUID()}${extension}`);
  },
});

export const uploadMachineImages = multer({
  storage,
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: MAX_MACHINE_IMAGES,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes[file.mimetype]) {
      return callback(new Error("UNSUPPORTED_IMAGE_TYPE"));
    }

    callback(null, true);
  },
});