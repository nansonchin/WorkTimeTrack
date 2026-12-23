import express from "express";
import cors from "cors";
import { env } from "./lib/env.js";
import { healthRoute } from "./modules/health/health.routes.js";
import { errorHandler, notFound } from "./middlewares/error-handler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import cookieParser from "cookie-parser";
import { attendanceRouter } from "./modules/attendances/attendance.routes.js";
import { adminCorrectionRouter, correctionRouter } from "./modules/correction/correction.routes.js";

export const app = express()

app.use(cors({origin:env.CLIENT_ORIGIN, credentials:true}))
app.use(express.json())
app.use(cookieParser())

app.use("/api/health",healthRoute)
app.use("/api/auth", authRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/corrections", correctionRouter);
app.use("/api/admin/corrections", adminCorrectionRouter);

app.use(notFound)
app.use(errorHandler)