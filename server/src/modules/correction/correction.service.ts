import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { fromCompanyTime, toWorkDate } from "../../lib/workDate.js";
import {
  CreateCorrectionInput,
  RequestStatusFilter,
} from "./correction.schema.js";

export async function createCorrection(
  userId: string,
  input: CreateCorrectionInput,
) {
  const { workDate, clockIn, clockOut, reason } = input;

  const now = new Date();
  const clockInAt = fromCompanyTime(workDate, clockIn);
  const clockOutAt = clockOut ? fromCompanyTime(workDate, clockOut) : null;

  if (clockInAt > now || (clockOutAt && clockOutAt > now)) {
    throw new AppError(400, "You cannot request a time in the future");
  }
  // Only today may be left without a clock out time
  if (!clockOutAt && workDate !== toWorkDate(now)) {
    throw new AppError(400, "Clock out time is required for past days");
  }

  try {
    return await prisma.correction.create({
      data: {
        userId,
        workDate,
        clockInAt,
        clockOutAt,
        reason,
        pendingKey: `${userId}:${workDate}`,
      },
      omit: { pendingKey: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "A request for this date is already pending");
    }
    throw error;
  }
}

export function listOwn(userId: string) {
  return prisma.correction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    omit: { pendingKey: true },
  });
}

export function listAll(status: RequestStatusFilter) {
  return prisma.correction.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "asc" },
    omit: { pendingKey: true },
    include: { user: { select: { name: true, employeeNo: true } } },
  });
}

export async function review(
  id: string,
  reviewerId: string,
  status: "APPROVED" | "REJECTED",
  note?: string,
) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.correction.findUnique({ where: { id } });
    if (!request) {
      throw new AppError(404, "Request not found");
    }
    if (request.userId === reviewerId) {
      throw new AppError(403, "You cannot review your own request");
    }

    const { count } = await tx.correction.updateMany({
      where: { id, status: "PENDING" },
      data: {
        status,
        reviewerId,
        reviewNote: note ?? null,
        reviewedAt: new Date(),
        pendingKey: null,
      },
    });
    if (count === 0)
      throw new AppError(409, "Request has already been reviewed");

    if (status === "APPROVED") {
      const { userId, workDate, clockInAt } = request;
      const key = { userId_workDate: { userId, workDate } };
      const existing = await tx.attendance.findUnique({ where: key });
      const clockOutAt = request.clockOutAt ?? existing?.clockOutAt ?? null;

      if (clockOutAt && clockOutAt <= clockInAt) {
        throw new AppError(409, "Clock in must be earlier than clock out");
      }
      await tx.attendance.upsert({
        where: key,
        create: { userId, workDate, clockInAt, clockOutAt },
        update: { clockInAt, clockOutAt },
      });
      await tx.correction.update({
        where: { id },
        data: {
          previousClockInAt: existing?.clockInAt ?? null,
          previousClockOutAt: existing?.clockOutAt ?? null,
        },
      });
    }
    return tx.correction.findUnique({
      where: { id },
      omit: { pendingKey: true },
    });
  });
}
