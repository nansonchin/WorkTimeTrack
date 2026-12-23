import { Router } from "express";
import * as controller from "./leave.controller.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { requireAdmin } from "../../middlewares/require-admin.js";

export const leaveRouter = Router();
leaveRouter.use(requireAuth);
leaveRouter.get("/", controller.listOwn);
leaveRouter.get("/balances", controller.balances);
leaveRouter.post("/", controller.create);
leaveRouter.post("/:id/cancel", controller.cancel);

export const adminLeaveRouter = Router();
adminLeaveRouter.use(requireAuth, requireAdmin);
adminLeaveRouter.get("/", controller.listAll);
adminLeaveRouter.post("/:id/approve", controller.approve);
adminLeaveRouter.post("/:id/reject", controller.reject);
