import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  API_PREFIX: z.string().default("/api/v1"),
  MONGODB_URI: z
    .string()
    .min(1)
    .default("mongodb://127.0.0.1:27017/bonny_verify"),
  JWT_ACCESS_SECRET: z.string().min(32).optional(),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  CLIENT_ORIGINS: z.string().default("http://localhost:5173"),
  LOG_LEVEL: z.string().default("info"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  RESEND_API_KEY: z.string().optional(),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SECRET_KEY: z.string().min(1),
  EMAIL_FROM: z.string().default("onboarding@resend.dev"),
  APP_BASE_URL: z.string().url().default("http://localhost:5173"),
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error(
    "Invalid environment configuration:",
    parsed.error.flatten().fieldErrors,
  );
  process.exit(1);
}
if (
  isProduction &&
  (!parsed.data.JWT_ACCESS_SECRET || !parsed.data.JWT_REFRESH_SECRET)
) {
  console.error(
    "Production requires JWT_ACCESS_SECRET and JWT_REFRESH_SECRET in the environment.",
  );
  process.exit(1);
}
export const env = {
  ...parsed.data,
  // Development-only defaults make the project runnable before .env is configured.
  // Replace both secrets before deployment; production has no defaults.
  JWT_ACCESS_SECRET:
    parsed.data.JWT_ACCESS_SECRET ||
    "local-development-access-secret-change-before-production",
  JWT_REFRESH_SECRET:
    parsed.data.JWT_REFRESH_SECRET ||
    "local-development-refresh-secret-change-before-production",
  clientOrigins: parsed.data.CLIENT_ORIGINS.split(",")
    .map((v) => v.trim())
    .filter(Boolean),
};
