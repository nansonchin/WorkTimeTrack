import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { workRules } from "../../lib/work-rules.js";
import { toWorkDate } from "../../lib/workDate.js";
import { getHolidayDates } from "../holiday/holiday.service.js";
import { countLeaveDays } from "./leave.calc.js";
import { CreateLeaveInput, LeaveStatusFilter } from "./leave.schema.js";

const inYear = (year: string) => ({
  gte: `${year}-01-01`,
  lte: `${year}-12-31`,
});

export async function getBalances(
  userId: string,
  year = toWorkDate(new Date()).slice(0, 4),
) {
  const rows = await prisma.leaveRequest.groupBy({
    by: ["type", "status"],
    where: {
      userId,
      startDate: inYear(year),
      status: { in: ["PENDING", "APPROVED"] },
    },
    _sum: { days: true },
  });

  return (["ANNUAL", "MEDICAL"] as const).map((type) => {
    const sum = (status: "PENDING" | "APPROVED") =>
      rows.find((r) => r.type === type && r.status === status)?._sum.days ?? 0;
    const entitled = workRules.leaveEntitlement[type];
    const used = sum("APPROVED");
    const pending = sum("PENDING");
    return {
      type,
      entitled,
      used,
      pending,
      remaining: entitled - used - pending,
    };
  });
}

export async function createLeave(userId: string, input: CreateLeaveInput) {
  const { type, startDate, endDate, reason } = input;
  if (type === "ANNUAL" && startDate < toWorkDate(new Date())) {
    throw new AppError(400, "Annual leave cannot start in the past");
  }
  const holidays = await getHolidayDates(startDate, endDate);
  const days = countLeaveDays(startDate, endDate, holidays);
  if (days === 0) throw new AppError(400, "There are no working days in this range");

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

    const active = { userId, status: { in: ["PENDING" as const, "APPROVED" as const] } };
    const overlap = await tx.leaveRequest.findFirst({
      where: { ...active, startDate: { lte: endDate }, endDate: { gte: startDate } },
    });
    if (overlap) throw new AppError(409, "You already have leave on these dates");

    const { _sum } = await tx.leaveRequest.aggregate({
      where: { ...active, type, startDate: inYear(startDate.slice(0, 4)) },
      _sum: { days: true },
    });
    const remaining = workRules.leaveEntitlement[type] - (_sum.days ?? 0);
    if (days > remaining) {
      throw new AppError(409, `Not enough leave: ${remaining} day(s) remaining`);
    }

    return tx.leaveRequest.create({
      data: { userId, type, startDate, endDate, days, reason },
    });
  });
}

export function listOwn(userId: string) {
  return prisma.leaveRequest.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}



export function listAll(status: LeaveStatusFilter) {
  return prisma.leaveRequest.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "asc" },
    include: { user: { select: { name: true, employeeNo: true } } },
  });
}

export async function cancel(id: string, userId: string) {
  const { count } = await prisma.leaveRequest.updateMany({
    where: { id, userId, status: "PENDING" },
    data: { status: "CANCELLED" },
  });
  if (count === 0) throw new AppError(409, "Only your pending requests can be cancelled");
  return prisma.leaveRequest.findUnique({ where: { id } });
}

export async function review(
  id: string,
  reviewerId: string,
  status: "APPROVED" | "REJECTED",
  note?: string,
) {
  const request = await prisma.leaveRequest.findUnique({ where: { id } });
  if (!request) throw new AppError(404, "Request not found");
  if (request.userId === reviewerId) {
    throw new AppError(403, "You cannot review your own request");
  }

  const { count } = await prisma.leaveRequest.updateMany({
    where: { id, status: "PENDING" },
    data: { status, reviewerId, reviewNote: note ?? null, reviewedAt: new Date() },
  });
  if (count === 0) throw new AppError(409, "Request is no longer pending");
  return prisma.leaveRequest.findUnique({ where: { id } });
}
