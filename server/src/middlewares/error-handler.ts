import { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../lib/app-error.js";

export const notFound: RequestHandler = (req) => {
  throw new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
    });
    return;
  }

  if (err.expose && err.status < 50) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
};
