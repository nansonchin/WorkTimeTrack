import { env } from "./env.js";

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: env.COMPANY_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function toWorkDate(date: Date) {
  return formatter.format(date);
}

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: env.COMPANY_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function toMinutesOfDay(date: Date) {
  const [hour, minute] = timeFormatter.format(date).split(":").map(Number);
  return hour! * 60 + minute!;
}

export function fromCompanyTime(workDate: string, time: string) {
  const guess = new Date(`${workDate}T${time}:00Z`);
  const shownDay = Date.parse(toWorkDate(guess));
  const dayShift = (shownDay - Date.parse(workDate)) / 60_000;
  const [hour, minute] = time.split(":").map(Number);
  const offset = dayShift + toMinutesOfDay(guess) - (hour! * 60 + minute!);
  return new Date(guess.getTime() - offset * 60_000);
}