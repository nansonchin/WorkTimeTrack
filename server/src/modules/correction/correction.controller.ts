import z from "zod";
import { AppError } from "../../lib/app-error.js";
import { Request, RequestHandler } from "express";
import {
  createCorrectionSchema,
  listSchema,
  offlineSchema,
  reviewSchema,
} from "./correction.schema.js";
import * as correctionService from "./correction.service.js";
import { parse } from "../../lib/validate.js";

export const create: RequestHandler = async (req, res) => {
  const input = parse(
    createCorrectionSchema,
    req.body,
    "Provide workDate, clockIn (HH:mm), a later clockOut and a reason",
  );

  const request = await correctionService.createCorrection(
    res.locals.userId,
    input,
  );
  res.status(201).json({ request });
};

export const listOwn: RequestHandler = async (_req, res) => {
  res.json({ requests: await correctionService.listOwn(res.locals.userId) });
};

export const listAll: RequestHandler = async (req, res) => {
  const { status } = parse(listSchema, req.query, "Unknown status");
  res.json({
    requests: await correctionService.listAll(status),
  });
};

const reviewAs =
  (status: "APPROVED" | "REJECTED"): RequestHandler =>
  async (req: Request, res) => {
    const { note } = parse(reviewSchema, req.body ?? {}, "Note is too long");
    const request = await correctionService.review(
      String(req.params.id),
      res.locals.userId,
      status,
      note,
    );
    res.json({ request });
  };

export const approve = reviewAs("APPROVED");
export const reject = reviewAs("REJECTED");

export const offline: RequestHandler = async (req, res) => {
  const input = parse(offlineSchema, req.body, "Invalid offline record");

  await correctionService.saveOffline(res.locals.userId, input);
  res.status(204).end();
};
