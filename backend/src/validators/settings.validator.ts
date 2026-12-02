
import { z } from "zod";

export const updateSettingsSchema = z.object({
  business_name: z.string().trim().min(2).max(150),

  business_email: z
    .string()
    .trim()
    .max(254)
    .refine(
      (value) => value === "" || z.string().email().safeParse(value).success,
      "Please provide a valid business email"
    )
    .transform((value) => value.toLowerCase()),

  business_phone: z.string().trim().max(30),

  business_address: z.string().trim().max(500),

  currency: z.enum(["NPR", "USD", "INR"]),

  timezone: z.enum([
    "Asia/Kathmandu",
    "Asia/Kolkata",
    "UTC",
  ]),

  date_format: z.enum([
    "DD/MM/YYYY",
    "MM/DD/YYYY",
    "YYYY-MM-DD",
  ]),
});

export type UpdateSettingsInput = z.infer<
  typeof updateSettingsSchema
>;
