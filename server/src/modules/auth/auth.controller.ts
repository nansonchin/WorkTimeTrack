import { CookieOptions, RequestHandler } from "express";
import { changePasswordSchema, loginSchema } from "./auth.schema.js";
import { parse } from "../../lib/validate.js";
import * as authService from "./auth.service.js";
import { cookieOptions, setSessionCookie } from "../../lib/session-cookie.js";


export const login: RequestHandler = async (req, res) => {
  const input = parse(loginSchema, req.body, "Please enter a valid email and password");
  const { id, version } = await authService.verifyCredentials(input);

  setSessionCookie(res, { userId: id, version, rememberMe: input.rememberMe });
  res.json({ user: await authService.getProfile(id) });
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie("token", cookieOptions);
  res.status(204).end();
};

export const me: RequestHandler = async (_req, res) => {
  res.json({ user: await authService.getProfile(res.locals.userId) });
};

export const changePassword: RequestHandler = async (req, res) => {
  const { currentPassword, newPassword } = parse(
    changePasswordSchema,
    req.body,
    "New password needs at least 8 characters and must differ from the current one",
  );
  const { userId, rememberMe } = res.locals;
  const version = await authService.changePassword(userId, currentPassword, newPassword);

  setSessionCookie(res, { userId, version, rememberMe });
  res.status(204).end();
};
