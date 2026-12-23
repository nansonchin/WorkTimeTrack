import { Request,RequestHandler } from "express";
import { createLeaveSchema, listSchema, reviewSchema } from "./leave.schema.js";
import { parse } from "../../lib/validate.js";
import * as leaveService from "./leave.service.js";

export const create: RequestHandler = async (req, res) => {
  const input = parse(
    createLeaveSchema,
    req.body,
    "Provide type, startDate, endDate (same year) and a reason",
  );

  const request = await leaveService.createLeave(res.locals.userId, input);
  res.status(201).json({ request });
};


export const balances: RequestHandler = async (_req, res) => {
  res.json({ balances: await leaveService.getBalances(res.locals.userId) });
};

export const listOwn: RequestHandler = async (_req, res) => {
  res.json({ requests: await leaveService.listOwn(res.locals.userId) });
};

export const listAll: RequestHandler = async (req, res) => {
  const { status } = parse(listSchema, req.query, "Unknown status");
  res.json({ requests: await leaveService.listAll(status) });
};

export const cancel: RequestHandler = async (req: Request, res) => {
  const request = await leaveService.cancel(String(req.params.id), res.locals.userId);
  res.json({ request });
};

const reviewAs =
  (status: "APPROVED" | "REJECTED"): RequestHandler =>
  async (req: Request, res) => {
    const { note } = parse(reviewSchema, req.body ?? {}, "Note is too long");
    const request = await leaveService.review(
      String(req.params.id),
      res.locals.userId,
      status,
      note,
    );
    res.json({ request });
  };

export const approve = reviewAs("APPROVED");
export const reject = reviewAs("REJECTED");
