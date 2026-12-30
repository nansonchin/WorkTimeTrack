import * as webpush from "web-push";
import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { workRules } from "../../lib/work-rules.js";
import { toMinutesOfDay, toWorkDate } from "../../lib/workDate.js";
import { getHolidayDates } from "../holiday/holiday.service.js";
import { dueReminder, ReminderType } from "./reminder.rules.js";
import { env } from "../../lib/env.js";

const messages: Record<ReminderType, string> = {
  CLOCK_IN: "You haven't clocked in today.",
  CLOCK_OUT: "Don't forget to clock out.",
};

function vapid() {
  const {
    VAPID_PUBLIC_KEY: publicKey,
    VAPID_PRIVATE_KEY: privateKey,
    VAPID_SUBJECT: subject,
  } = env;
  if (!publicKey || !privateKey || !subject) {
    throw new AppError(503, "Push notifications are not configured");
  }

  return { publicKey, privateKey, subject };
}

export const getPublicKey = () => vapid().publicKey;

export const unsubscribe = (userId: string, endpoint: string) =>
  prisma.pushSubscription.deleteMany({ where: { userId, endpoint } });

async function claim(userId: string, workDate: string, type: ReminderType) {
  try {
    await prisma.reminderLog.create({ data: { userId, workDate, type } });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return false;
    throw error;
  }
}

export async function sendReminders(now = new Date()) {
  const vapidDetails = vapid();
  const workDate = toWorkDate(now);
  const holidays = await getHolidayDates(workDate, workDate);
  if (
    workRules.restDays.includes(new Date(workDate).getUTCDay()) ||
    holidays.has(workDate)
  ) {
    return { sent: 0 };
  }

  const users = await prisma.user.findMany({
    where: {
      pushSubscriptions: { some: {} },
      leaves: {
        none: {
          status: "APPROVED",
          startDate: { lte: workDate },
          endDate: { gte: workDate },
        },
      },
    },
    include: {
      pushSubscriptions: true,
      attendances: { where: { workDate } },
    },
  });

  let sent = 0;
  for (const user of users) {
    const type = dueReminder(toMinutesOfDay(now), user.attendances[0]);
    if (!type || !(await claim(user.id, workDate, type))) continue;

    for (const { endpoint, p256dh, auth } of user.pushSubscriptions) {
      try {
        await webpush.sendNotification(
          { endpoint, keys: { p256dh, auth } },
          JSON.stringify({ title: "WorkTrack", body: messages[type] }),
          { vapidDetails, TTL: 60 * 60, timeout: 10_000 },
        );
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410)
          await unsubscribe(user.id, endpoint);
        else console.error("Push failed", status);
      }
    }
  }
  return {sent};
}
