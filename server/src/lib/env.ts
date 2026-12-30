import z from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  CLIENT_ORIGIN: z.url(),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),

  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().optional(),
  CRON_SECRET: z.string().optional(),
  COMPANY_TIMEZONE: z.string().default("Asia/Kuala_Lumpur"),
});

export const env = envSchema.parse(process.env);
