import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { clockIn, clockOut, today } from "./attendance.controller.js";

export const attendanceRouter = Router()

attendanceRouter.use(requireAuth)

attendanceRouter.get("/today", today);
attendanceRouter.post("/clock-in", clockIn);
attendanceRouter.post("/clock-out", clockOut);
