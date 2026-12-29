import jwt from "jsonwebtoken";
import { env } from "./env.js";

export interface Session {
  userId: string;
  version: number;
  rememberMe: boolean;
}

export function signToken({ userId, version, rememberMe }: Session, expiresInSeconds: number){
    return jwt.sign({},env.JWT_SECRET,{
        subject:userId,
        expiresIn:expiresInSeconds
    })
}

export function verifyToken(token: string): Session {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || !payload.sub) {
    throw new Error("Invalid token payload");
  }
  return {
    userId: payload.sub,
    version: Number(payload.version),
    rememberMe: Boolean(payload.rememberMe),
  };
}
