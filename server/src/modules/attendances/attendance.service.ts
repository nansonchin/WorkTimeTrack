import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { toWorkDate } from "../../lib/workDate.js";
import { getHolidayDates } from "../holiday/holiday.service.js";
import { assertInOffice, getOffice } from "../office/office.service.js";
import { HistoryQuery } from "./attendace.schema.js";
import { summarize } from "./attendance.calc.js";
import type { Position } from "../office/office.schema.js";

function findByDate(userId: string, workDate: string) {
  return prisma.attendance.findUnique({
    where: { userId_workDate: { userId, workDate } },
  });
}

export async function getToday(userId: string) {
  const record = await findByDate(userId, toWorkDate(new Date()));
  if (!record) {
    return null;
  }

  const holidays = await getHolidayDates(record.workDate, record.workDate);
  return { ...record, ...summarize(record, holidays.has(record.workDate)) };
}

export async function getHistory(userId: string, query: HistoryQuery) {
  const today = toWorkDate(new Date());
  const to = query.to ?? today;
  const from = query.from ?? `${to.slice(0, 7)}-01`;

  const rows = await prisma.attendance.findMany({
    where: {
      userId,
      workDate: { gte: from, lte: to },
    },
    orderBy: {
      workDate: "desc",
    },
  });

  const holidays = await getHolidayDates(from, to);

  const records = rows.map((row) => ({
    ...row,
    ...summarize(row, holidays.has(row.workDate)),
  }));
  const totals = {
    daysAttended: records.length,
    lateDays: records.filter((r) => r.lateMinutes > 0).length,
    workedMinutes: records.reduce((sum, r) => sum + (r.workedMinutes ?? 0), 0),
    overtimeMinutes: records.reduce(
      (sum, r) => sum + (r.overtimeMinutes ?? 0),
      0,
    ),
  };

  return { from, to, records, totals };
}

export async function clockIn(userId: string, position?: Position) {
  await assertInOffice(position);

  const office = await getOffice()
  const now = new Date();

  try {
    return await prisma.attendance.create({
      data: {
        userId,
        workDate: toWorkDate(now),
        clockInAt: now,
        ...(office &&
          position && {
            clockInLat: position.latitude,
            clockInLng: position.longitude,
          }),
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
  const record = await findByDate(userId, workDate);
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
