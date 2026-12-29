import type { CookieOptions, Response } from "express";
import { env } from "./env.js";
import { signToken, type Session } from "./token.js";

const DAY = 24*60*60;

export const cookieOptions:CookieOptions={
    httpOnly:true,
    sameSite:"lax",
    secure: env.NODE_ENV === "production",
    path: "/",
}

export function setSessionCookie(res: Response, session: Session) {
  const lifetime = session.rememberMe ? 30 * DAY : DAY;
  res.cookie("token", signToken(session, lifetime), {
    ...cookieOptions,
    ...(session.rememberMe && { maxAge: lifetime * 1000 }),
  });
}
