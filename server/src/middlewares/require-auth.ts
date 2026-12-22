import { RequestHandler } from "express";
import { AppError } from "../lib/app-error.js";
import { verifyToken } from "../lib/token.js";

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new AppError(401, "Please log in");

  try {
    res.locals.userId = verifyToken(token);
  } catch {
    throw new AppError(401, "Session expired, please log in again");
  }
  next();
};
