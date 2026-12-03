
import dotenv from "dotenv";
import { z } from "zod";

// Load variables from .env
dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  DB_PATH: z.string().min(1, "Database path is required"),

  JWT_SECRET: z
    .string()
    .min(32, "JWT secret must be at least 32 characters"),

  FIREBASE_SERVICE_ACCOUNT_PATH: z.string().min(1).optional(),

  // Gmail SMTP configuration
  SMTP_HOST: z.string().default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().email().optional(),
  SMTP_PASS: z.string().optional(),
  CONTACT_NOTIFICATION_EMAIL: z.string().email().optional(),
});

// Validate environment variables
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:");
  console.error(parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsedEnv.data;
