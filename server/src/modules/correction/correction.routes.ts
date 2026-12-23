import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { listAll, listOwn } from "./correction.service.js";
import { approve, create, reject } from "./correction.controller.js";
import { requireAdmin } from "../../middlewares/require-admin.js";

export const correctionRouter =Router()
correctionRouter.use(requireAuth)
correctionRouter.get("/",listOwn)
correctionRouter.post("/",create)

export const adminCorrectionRouter = Router()
adminCorrectionRouter.use(requireAuth, requireAdmin);
adminCorrectionRouter.get("/", listAll);
adminCorrectionRouter.post("/:id/approve", approve);
adminCorrectionRouter.post("/:id/reject", reject);