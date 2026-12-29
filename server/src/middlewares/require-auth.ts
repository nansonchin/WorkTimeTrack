import { RequestHandler } from "express";
import { AppError } from "../lib/app-error.js";
import { Session, verifyToken } from "../lib/token.js";
import { prisma } from "../lib/prisma.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new AppError(401, "Please log in");

  let session: Session;
  try {
    session = verifyToken(token);
  } catch {
    throw new AppError(401, "Session expired, please log in again");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { tokenVersion: true },
  });
  if (user?.tokenVersion !== session.version) {
    throw new AppError(401, "Session expired, please log in again");
  }

  res.locals.userId = session.userId;
  res.locals.rememberMe = session.rememberMe;
  next();
};
