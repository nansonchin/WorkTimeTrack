import z from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  CLIENT_ORIGIN: z.url(),
});

export const env = envSchema.parse(process.env);
