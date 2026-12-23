import { RequestHandler } from "express";
import * as attendanceService from "./attendance.service.js";

export const today:RequestHandler = async (_req,res)=>{
    const record = await attendanceService.getToday(res.locals.userId)
    res.json({record,serverTime:new Date().toISOString()})
}

export const clockIn:RequestHandler = async (_req,res)=>{
    const record = await attendanceService.clockIn(res.locals.userId);
    res.status(201).json({record})
}

export const clockOut: RequestHandler = async (_req, res) => {
  const record = await attendanceService.clockOut(res.locals.userId);
  res.json({ record });
};
