const TIME_ZONE = "Asia/Kuala_Lumpur";
const START = 9 * 60;
const END = 18 * 60;
const LUNCH_START = 12 * 60;
const LUNCH_END = 13 * 60;

const format = (
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale = "en-GB",
) =>
  new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, ...options }).format(
    date,
  );

export const toDateKey = (date: Date) =>
  format(date, { year: "numeric", month: "2-digit", day: "2-digit" }, "en-CA");

export const formatClock = (date: Date) =>
  format(date, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

export const formatTime = (iso: string) =>
  format(new Date(iso), {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

export const formatDay = (date: Date) =>
  format(date, { weekday: "long", day: "numeric", month: "long" });

const secondsOfDay = (date: Date) => {
  const [h, m, s] = formatClock(date).split(":").map(Number);
  return h! * 3600 + m! * 60 + s!;
};

export const greeting = (date: Date) => {
  const hour = secondsOfDay(date) / 3600;
  return hour < 12
    ? "Good morning"
    : hour < 18
      ? "Good afternoon"
      : "Good evening";
};

export const isWeekend = (dateKey: string) => [0, 6].includes(new Date(dateKey).getUTCDay());

export function liveTotals(clockIn: Date, end: Date, isRestDay: boolean) {
  const from = secondsOfDay(clockIn);
  const to = from + Math.max(0, Math.floor((end.getTime() - clockIn.getTime()) / 1000));
  const lunch = Math.max(0, Math.min(to, LUNCH_END * 60) - Math.max(from, LUNCH_START * 60));
  const worked = to - from - lunch;
  const overtime = isRestDay ? worked : Math.max(0, to - Math.max(from, END * 60));
  const lateMinutes = isRestDay ? 0 : Math.max(0, Math.floor(from / 60) - START);
  return { worked, overtime, lateMinutes };
}

const pad = (n: number) => String(n).padStart(2, "0");

export const formatTimer = (seconds: number) =>
  `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;

export const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 3600)}h ${Math.floor(seconds / 60) % 60}m`;
