import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { getPublicKey, sendReminders, unsubscribe } from "./push.service.js";
import { parse } from "../../lib/validate.js";
import { unsubscribeSchema } from "./push.schema.js";
import { AppError } from "../../lib/app-error.js";
import { env } from "../../lib/env.js";
import { timingSafeEqual } from "crypto";

export const pushRouter = Router()
pushRouter.use(requireAuth)

pushRouter.get("/public-key",(_req,res)=>{
   res.json({ publicKey: getPublicKey() });
})

pushRouter.post("/subscribe", async(req,res)=>{
  const {endpoint}= parse(unsubscribeSchema,req.body,"Missing endpoint")
  await unsubscribe(res.locals.userId, endpoint)
  res.status(204).end()
})

export const cronRouter = Router()

cronRouter.post("/reminders",async(req,res)=>{
  const expected = Buffer.from(`Bearer ${env.CRON_SECRET}`);
  const given = Buffer.from(req.headers.authorization ?? "");
  if (!env.CRON_SECRET || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    throw new AppError(401, "Not allowed");
  }
  res.json(await sendReminders());
})