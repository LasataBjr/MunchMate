
import dotenv from "dotenv";
import { z } from "zod";

// Load variables from .env
dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  BIND_HOST: z.string().min(1).optional(),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  DB_PATH: z.string().min(1, "Database path is required"),

  JWT_SECRET: z
    .string()
    .min(32, "JWT secret must be at least 32 characters"),
  APP_ORIGIN: z.url({ protocol: /^https?$/ }).optional(),
  TRUST_PROXY: z.string().min(1).optional(),
  ADMIN_MFA_KEY: z.string().regex(/^[a-f0-9]{64}$/i).optional(),

  // Gmail SMTP configuration
  SMTP_HOST: z.string().default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().email().optional(),
  SMTP_PASS: z.string().optional(),
  CONTACT_NOTIFICATION_EMAIL: z.string().email().optional(),
}).refine(
  (settings) => settings.NODE_ENV !== "production" || !settings.APP_ORIGIN || URL.parse(settings.APP_ORIGIN)?.protocol === "https:",
  { path: ["APP_ORIGIN"], message: "The production origin must use HTTPS" },
);

// Validate environment variables
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:");
  console.error(parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsedEnv.data;
