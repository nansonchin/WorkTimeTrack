import { workRules } from "../../lib/work-rules.js";

interface AbsentInput {
  dates: string[];
  today: string;
  joinedOn: string;
  attended: Set<string>;
  holidays: Set<string>;
  leaves: { startDate: string; endDate: string }[];
}

export function findAbsentDates({
  dates,
  today,
  joinedOn,
  attended,
  holidays,
  leaves,
}: AbsentInput) {
  return dates.filter(
    (date) =>
      date >= joinedOn &&
      date < today &&
      !workRules.restDays.includes(new Date(date).getUTCDay()) &&
      !holidays.has(date) &&
      !attended.has(date) &&
      !leaves.some((l) => l.startDate <= date && date <= l.endDate),
  );
}
