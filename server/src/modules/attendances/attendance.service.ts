import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { toWorkDate } from "../../lib/workDate.js";

function findByDate(userId: string, workDate: string) {
  return prisma.attendance.findUnique({
    where: {
      userId_workDate: { userId, workDate },
    },
  });
}

export function getToday(userId: string) {
  return findByDate(userId, toWorkDate(new Date()));
}

export async function clockIn(userId: string) {
  const now = new Date();

  try {
    return await prisma.attendance.create({
      data: {
        userId,
        workDate: toWorkDate(now),
        clockInAt: now,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "You have already clocked in today");
    }
    throw error;
  }
}

export async function clockOut(userId: string) {
  const now = new Date();
  const workDate = toWorkDate(now);

  const { count } = await prisma.attendance.updateMany({
    where: { userId, workDate, clockOutAt: null },
    data: { clockOutAt: now },
  });
  const record = await findByDate(userId,workDate)
    if (count === 0) {
    throw new AppError(
      409,
      record
        ? "You have already clocked out today"
        : "You have not clocked in today",
    );
  }
  return record;
}
