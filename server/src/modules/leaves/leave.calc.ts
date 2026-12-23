import { workRules } from "../../lib/work-rules.js";

export function countLeaveDays(
  start: string,
  end: string,
  holidays: Set<string>,
) {
  let days = 0;
  const current = new Date(start);
  const last = new Date(end);

  while (current <= last) {
    const date = current.toISOString().slice(0, 10);
    if (
      !workRules.restDays.includes(current.getUTCDay()) &&
      !holidays.has(date)
    ) {
      days += 1;
    }
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return days;
}
