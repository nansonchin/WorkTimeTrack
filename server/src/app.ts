import express from "express";
import cors from "cors";
import { env } from "./lib/env.js";
import { healthRoute } from "./modules/health/health.routes.js";
import { errorHandler, notFound } from "./middlewares/error-handler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { attendanceRouter } from "./modules/attendances/attendance.routes.js";
import { adminCorrectionRouter, correctionRouter } from "./modules/correction/correction.routes.js";
import { adminHolidayRouter, holidayRouter } from "./modules/holiday/holiday.routes.js";
import { adminLeaveRouter, leaveRouter } from "./modules/leaves/leave.routes.js";
import { reportRouter } from "./modules/report/report.routes.js";
import { adminOfficeRouter } from "./modules/office/office.routes.js";
import { cronRouter } from "./modules/push/push.routes.js";

export const app = express()

app.use(cors({origin:env.CLIENT_ORIGIN, credentials:true}))
app.use(express.json())
app.use(cookieParser())

app.use("/api/health", healthRoute);
app.use("/api/auth", authRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/corrections", correctionRouter);
app.use("/api/admin/corrections", adminCorrectionRouter);
app.use("/api/leaves", leaveRouter);
app.use("/api/admin/leaves", adminLeaveRouter);
app.use("/api/holidays", holidayRouter);
app.use("/api/push", authRouter);
app.use("/api/cron", cronRouter);
app.use("/api/admin/office", adminOfficeRouter);
app.use("/api/reports", reportRouter);
app.use("/api/admin/holidays", adminHolidayRouter);

app.use(notFound)
app.use(errorHandler)