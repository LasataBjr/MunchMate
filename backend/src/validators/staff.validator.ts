
import { z } from "zod";

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(150),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email")
    .max(254)
    .transform((email) => email.toLowerCase()),

  password: z.string().min(8).max(128),

  role_id: z.number().int().positive(),
});

export const updateStaffSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),

    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .max(254)
      .transform((email) => email.toLowerCase())
      .optional(),

    password: z.string().min(8).max(128).optional(),

    role_id: z.number().int().positive().optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: "At least one field must be provided" }
  );

export const updateStaffStatusSchema = z.object({
  is_active: z.boolean(),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type UpdateStaffStatusInput = z.infer<
  typeof updateStaffStatusSchema
>;
