import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { toWorkDate } from "../../lib/workDate.js";
import { getHistory } from "../attendances/attendance.service.js";
import { getHolidayDates } from "../holiday/holiday.service.js";
import { findAbsentDates } from "./report.calc.js";

function monthRange(month: string) {
  const [year, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year!, m!, 0)).getUTCDate();
  const dates = Array.from(
    { length: count },
    (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`,
  );
  return { dates, from: dates[0]!, to: dates[count - 1]! };
}

function lastSixMonths(month: string) {
  return Array.from({ length: 6 }, (_, i) => {
    const date = new Date(`${month}-01`);
    date.setUTCMonth(date.getUTCMonth() - (5 - i));
    return date.toISOString().slice(0, 7);
  });
}

const toHours = (minutes: number) => Math.round((minutes / 60) * 10) / 10;

export async function getMonthlyReport(userId: string, month: string) {
  const { dates, from, to } = monthRange(month);
  const months = lastSixMonths(month);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { createdAt: true },
  });
  if (!user) {
    throw new AppError(401, "Please log in");
  }

  const [history, holidays, leaves] = await Promise.all([
    getHistory(userId, { from: `${month[0]}-01`, to }),
    getHolidayDates(from, to),
    prisma.leaveRequest.findMany({
      where: {
        userId,
        status: "APPROVED",
        startDate: { lte: to },
        endDate: { gte: from },
      },
    }),
  ]);

  const records = history.records.filter((r) => r.workDate >= from);

  const sum = (
    rows: typeof records,
    key: "workedMinutes" | "overtimeMinutes",
  ) => toHours(rows.reduce((total, r) => total + (r[key] ?? 0), 0));

  const weekly = Array.from(
    { length: Math.ceil(dates.length / 7) },
    (_, i) => ({
      label: `W{i+1}`,
      hours: sum(
        records.filter(
          (r) => Math.ceil(Number(r.workDate.slice(8)) / 7) === i + 1,
        ),
        "workedMinutes",
      ),
    }),
  );

  const monthly = months.map((key) => {
    const rows = history.records.filter((r) => r.workDate.startsWith(key));
    return {
      label: key,
      hours: sum(rows, "workedMinutes"),
      overtime: sum(rows, "overtimeMinutes"),
    };
  });

   const absent = findAbsentDates({
    dates,
    today: toWorkDate(new Date()),
    joinedOn: toWorkDate(user.createdAt),
    attended: new Set(records.map((r) => r.workDate)),
    holidays,
    leaves,
  });

  return {
    summary: {
      workingDays: records.length,
      lateDays: records.filter((r) => r.lateMinutes > 0).length,
      absentDays: absent.length,
      totalHours: sum(records, "workedMinutes"),
      overtimeHours: sum(records, "overtimeMinutes"),
    },
    weekly,
    monthly,
  };
}
