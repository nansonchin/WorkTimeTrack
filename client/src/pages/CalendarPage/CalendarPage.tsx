import { useState } from "react";
import { formatDay, formatDuration, formatTime, toDateKey } from "../../lib/time";
import { leadingBlanks, monthDates, monthLabel, shiftMonth } from "../../lib/calendar";
import { useDayInfo } from "../../hooks/useAttedance";
import { useHistory } from "../../hooks/useHistory";
import styles from "./CalendarPage.module.scss";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";

const duration = (minutes: number | null) =>
  minutes === null ? "--" : formatDuration(minutes * 60);

export function CalendarPage() {
  const today = toDateKey(new Date());
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState(today);

  const dates = monthDates(month);
  const history = useHistory(dates[0]!, dates[dates.length - 1]!);
  const dayInfo = useDayInfo();

  const recordOf = (date: string) => history.data?.records.find((r) => r.workDate === date);

  const holidayOf = (date: string) =>
    dayInfo.data?.holidays.some((h) => h.date === date);
  const leaveOf = (date: string) =>
    dayInfo.data?.leaves.some((l) => l.startDate <= date && date <= l.endDate);

  const change = (step: number) => {
    const next = shiftMonth(month, step);
    setMonth(next);
    setSelected(`${next}-01`);
  };

  const record = recordOf(selected);
  const error = history.error ?? dayInfo.error;

  return (
    <>
      <div className={styles.header}>
        <button onClick={() => change(-1)} aria-label="Previous month">
          {}
        </button>
        <h2>{monthLabel(month)}</h2>
        <button onClick={() => change(1)} aria-label="Next month">
          ›
        </button>
      </div>
 <div className={styles.grid}>
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className={styles.weekday}>{d}</span>
        ))}
        {Array.from({ length: leadingBlanks(month) }, (_, i) => <span key={i} />)}
        {dates.map((date) => {
          const mark = recordOf(date) ? "✔" : leaveOf(date) ? "L" : holidayOf(date) ? "H" : "";
          return (
            <button
              key={date}
              className={styles.day}
              aria-pressed={date === selected}
              aria-current={date === today ? "date" : undefined}
              onClick={() => setSelected(date)}
            >
              {Number(date.slice(8))}
              <small>{mark}</small>
            </button>
          );
        })}
      </div>
      <p className={styles.legend}>✔ Attended · L Leave · H Holiday</p>
      {error && <p role="alert">{error.message}</p>}

      <SystemWindow title={formatDay(new Date(selected))}>
        {history.isPending ? (
          <p>Loading...</p>
        ) : record ? (
          <>
            <p>Clock in: {formatTime(record.clockInAt)}</p>
            <p>Clock out: {record.clockOutAt ? formatTime(record.clockOutAt) : "--"}</p>
            <p>Working: {duration(record.workedMinutes)}</p>
            <p>Late: {record.lateMinutes} mins</p>
            <p>Overtime: {duration(record.overtimeMinutes)}</p>
          </>
        ) : (
          <p>{leaveOf(selected) ? "On leave" : holidayOf(selected) ? "Public holiday" : "No attendance record"}</p>
        )}
      </SystemWindow>
    </>
  );
}
