import { workRules } from "../../lib/work-rules.js";
import { toMinutesOfDay } from "../../lib/workDate.js";

interface Times {
  workDate: string;
  clockInAt: Date;
  clockOutAt: Date | null;
}

export function summarize({ workDate, clockInAt, clockOutAt }: Times) {
  const { start, end, lunchStart, lunchEnd, restDays } = workRules;
  const isRestDay = restDays.includes(new Date(workDate).getUTCDay());

  const inAt = toMinutesOfDay(clockInAt);
  const lateMinutes = isRestDay ? 0 : Math.max(0, inAt - start);

  if (!clockOutAt) {
    return {
      isRestDay,
      lateMinutes,
      workedMinutes: null,
      overtimeMinutes: null,
    };
  }

  const outAt = toMinutesOfDay(clockOutAt);

  const lunch = Math.max(
    0,
    Math.min(outAt, lunchEnd) - Math.max(inAt, lunchStart),
  );

  const workedMinutes = outAt - inAt - lunch;

  const overtimeMinutes = isRestDay
    ? workedMinutes
    : Math.max(0, outAt - Math.max(inAt, end));

  return { isRestDay, lateMinutes, workedMinutes, overtimeMinutes };
}
