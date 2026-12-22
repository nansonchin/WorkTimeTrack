import { CookieOptions, RequestHandler } from "express";
import { env } from "../../lib/env.js";
import { getProfile, verifyCredentials } from "./auth.service.js";
import { loginSchema } from "./auth.schema.js";
import { AppError } from "../../lib/app-error.js";
import { signToken } from "../../lib/token.js";

const DAY = 24 * 60 * 60;

const cookieOption: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/",
};

export const login: RequestHandler = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(400, "Please enter a valid email and password");
  }

  const userId = await verifyCredentials(parsed.data);
  const { rememberMe } = parsed.data;
  const lifetime = rememberMe ? 30 * DAY : DAY;

  res.cookie("token",signToken(userId,lifetime),{
    ...cookieOption,
       ...(rememberMe && { maxAge: lifetime * 1000 }),

  })
  res.json({ user: await getProfile(userId) });
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie("token", cookieOption);
  res.status(204).end();
};

export const me: RequestHandler = async (req, res) => {
  res.json({
    user: await getProfile(res.locals.userId),
  });
};
