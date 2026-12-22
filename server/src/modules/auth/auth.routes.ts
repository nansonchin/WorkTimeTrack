import { rateLimit } from "express-rate-limit";
import { login, logout, me } from "./auth.controller.js";
import { requireAuth } from "../../middlewares/require-auth.js";
import { Router } from "express";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: "Too many attempts, please try again later" },
});

export const authRouter = Router();

authRouter.post("/login", loginLimiter, login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, me);
