import { RequestHandler } from "express";
import * as attendanceService from "./attendance.service.js";
import { historySchema } from "./attendace.schema.js";
import { AppError } from "../../lib/app-error.js";

export const today: RequestHandler = async (_req, res) => {
  const record = await attendanceService.getToday(res.locals.userId);
  res.json({ record, serverTime: new Date().toISOString() });
};

export const clockIn: RequestHandler = async (_req, res) => {
  const record = await attendanceService.clockIn(res.locals.userId);
  res.status(201).json({ record });
};

export const clockOut: RequestHandler = async (_req, res) => {
  const record = await attendanceService.clockOut(res.locals.userId);
  res.json({ record });
};

export const history: RequestHandler = async (req, res) => {
  const parsed = historySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new AppError(
      400,
      "Use a valid date range: from and to as YYYY-MM-DD",
    );
  }
  res.json(await attendanceService.getHistory(res.locals.userId, parsed.data));
};
