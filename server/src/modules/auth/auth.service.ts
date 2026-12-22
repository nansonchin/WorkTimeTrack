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
  return user.id;
}


export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    omit: { passwordHash: true },
  });

  if (!user) throw new AppError(401, "Please log in");
  return user;
}
