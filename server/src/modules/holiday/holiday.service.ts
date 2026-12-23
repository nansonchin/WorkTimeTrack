import { prisma } from "../../lib/prisma.js";

export async function getHolidayDates(from: string, to: string) {
  const rows = await prisma.holiday.findMany({
    where: { date: { gte: from, lte: to } },
  });

  return new Set(rows.map((row) => row.date));
}

export function listHolidays() {
  return prisma.holiday.findMany({ orderBy: { date: "asc" } });
}

export function saveHoliday(date: string, name: string) {
  return prisma.holiday.upsert({
    where: { date },
    create: {
      date,
      name,
    },
    update: { name },
  });
}

export async function removeHoliday(date: string) {
  await prisma.holiday.deleteMany({ where: { date } });
}