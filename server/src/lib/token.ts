import jwt from "jsonwebtoken";
import { env } from "./env.js";

export function signToken(userId:string,expiressInSeconds:number){
    return jwt.sign({},env.JWT_SECRET,{
        subject:userId,
        expiresIn:expiressInSeconds
    })
}

export function verifyToken(token:string){
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || !payload.sub) {
    throw new Error("Invalid token payload");
  }
  return payload.sub;
}