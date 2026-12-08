import { z } from "zod";

export const createContactMessageSchema = z.object({
  message: z.string().trim().min(10).max(5000),
});
