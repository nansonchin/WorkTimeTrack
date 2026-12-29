import { Router } from "express";
import z from "zod";
import { requireAuth } from "../../middlewares/require-auth.js";
import { getMonthlyReport } from "./report.service.js";
import { parse } from "../../lib/validate.js";

const querySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});

export const reportRouter = Router();

reportRouter.use(requireAuth);

reportRouter.get("/monthly", async (req, res) => {
  const { month } = parse(querySchema, req.query, "Provide month as YYYY-MM");
  res.json(await getMonthlyReport(res.locals.userId, month));
});
