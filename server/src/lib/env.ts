import z from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  CLIENT_ORIGIN: z.url(),
  DATABASE_URL:z.string().min(1)
});

export const env = envSchema.parse(process.env);
