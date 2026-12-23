import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { clockIn, clockOut, today, history } from "./attendance.controller.js";

export const attendanceRouter = Router();

attendanceRouter.use(requireAuth);

attendanceRouter.get("/today", today);
attendanceRouter.get("/history", history);
attendanceRouter.post("/clock-in", clockIn);
attendanceRouter.post("/clock-out", clockOut);
