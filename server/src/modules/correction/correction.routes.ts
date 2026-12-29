import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { approve, create, listAll, listOwn, offline, reject } from "./correction.controller.js";
import { requireAdmin } from "../../middlewares/require-admin.js";

export const correctionRouter =Router()
correctionRouter.use(requireAuth)
correctionRouter.get("/",listOwn)
correctionRouter.post("/",create)
correctionRouter.post("/offline", offline);

export const adminCorrectionRouter = Router()
adminCorrectionRouter.use(requireAuth, requireAdmin);
adminCorrectionRouter.get("/", listAll);
adminCorrectionRouter.post("/:id/approve", approve);
adminCorrectionRouter.post("/:id/reject", reject);