import bcrypt from "bcryptjs";
import { LoginInput } from "./auth.schema.js";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../lib/app-error.js";

const dummyHash = await bcrypt.hash("dummy-password", 12);

export async function verifyCredentials({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const matches = await bcrypt.compare(
    password,
    user?.passwordHash ?? dummyHash,
  );

  if (!user || !matches) {
    throw new AppError(401, "Wrong email or password");
  }
  return { id: user.id, version: user.tokenVersion };
}


export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    omit: { passwordHash: true },
  });

  if (!user) throw new AppError(401, "Please log in");
  return user;
}

export async function changePassword(userId:string,current:string,next:string){
  const user = await prisma.user.findUnique({
    where:{
      id:userId
    }
  })
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    throw new AppError(400, "Current password is wrong");
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: await bcrypt.hash(next, 12),
      tokenVersion: { increment: 1 },
    },
  });
  return updated.tokenVersion;
}