import type { z } from "zod";
import { AppError } from "./app-error.js";

export function parse<T extends z.ZodType>(schema: T, data: unknown, message: string) {
  const result = schema.safeParse(data);
  if (!result.success) throw new AppError(400, message);
  return result.data;
}
