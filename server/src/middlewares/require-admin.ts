import { RequestHandler } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";

export const requireAdmin: RequestHandler = async (_req, res, next) => {
  const user = await prisma.user.findUnique({
    where: {
      id: res.locals.userId,
    },
    select: { role: true },
  });

  if (user?.role !== "ADMIN") throw new AppError(403, "Admin access only");
  next();
};
