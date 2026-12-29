import { RequestHandler } from "express";
import * as attendanceService from "./attendance.service.js";
import { historySchema } from "./attendace.schema.js";
import { AppError } from "../../lib/app-error.js";
import { getOffice } from "../office/office.service.js";
import { positionSchema } from "../office/office.schema.js";
import { parse } from "../../lib/validate.js";
import { toCsv, toPdf } from "./attendance.export.js";

export const today: RequestHandler = async (_req, res) => {
  const record = await attendanceService.getToday(res.locals.userId);
  const locationRequired = Boolean(await getOffice())

  res.json({ record,locationRequired, serverTime: new Date().toISOString() });
};

export const clockIn: RequestHandler = async (req, res) => {
  const position = req.body?.latitude === undefined
  ? undefined :parse(positionSchema,req.body, "Invalid Location")

  const record = await attendanceService.clockIn(res.locals.userId, position);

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


export const exportFile: RequestHandler = async (req, res) => {
  const query = parse(historySchema, req.query, "Use a valid date range");
  const { from, to, records } = await attendanceService.getHistory(res.locals.userId, query);
  const rows = [...records].reverse();
  const filename = `attendance_${from}_${to}`;

  if (req.query.format === "pdf") {
    res.attachment(`${filename}.pdf`);
    toPdf(rows, `Attendance ${from} to ${to}`).pipe(res);
    return;
  }
  res.attachment(`${filename}.csv`).send(toCsv(rows));
};