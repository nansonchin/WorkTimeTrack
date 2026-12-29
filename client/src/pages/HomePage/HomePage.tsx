import { useState } from "react";
import { Button } from "../../components/Button/Button";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";
import { useClock, useDayInfo, useToday } from "../../hooks/useAttedance";
import { useLogout, User } from "../../hooks/useAuth";
import * as time from "../../lib/time";
import { useNow } from "../../hooks/useNow";
import styles from "./HomePage.module.scss";

export function HomePage({ user }: { user: User }) {
  const today = useToday();
  const dayInfo = useDayInfo();
  const clock = useClock(today.data?.locationRequired ?? false);
  const now = useNow(today.data?.offsetMs ?? 0);

  const [confirming, setConfirming] = useState(false);

  if (today.isPending) return <p>Loading...</p>;
  if (today.error) return <p role="alert">{today.error.message}</p>;

  const { record } = today.data;
  const dateKey = time.toDateKey(now);
  const onLeave = dayInfo.data?.leaves.some(
    (l) => l.startDate <= dateKey && dateKey <= l.endDate,
  );
  const isRestDay =
    time.isWeekend(dateKey) ||
    Boolean(dayInfo.data?.holidays.some((h) => h.date === dateKey));

  const working = Boolean(record && !record.clockOutAt);
  const totals = record
    ? time.liveTotals(
        new Date(record.clockInAt),
        record.clockOutAt ? new Date(record.clockOutAt) : now,
        isRestDay,
      )
    : null;

  const status = working
    ? totals!.overtime > 0
      ? "OVERTIME"
      : "WORKING"
    : onLeave && !record
      ? "LEAVE"
      : "OFF";

  const run = (action: "clock-in" | "clock-out") => {
    setConfirming(false);
    clock.mutate(action);
  };


  return (
    <>
      <header>
        <p className={styles.muted}>{time.greeting(now)}</p>
        <h2>{user.name}</h2>
        <p className={styles.muted}>{time.formatDay(now)}</p>
      </header>
      <SystemWindow title={`Status: ${status}`}>
        <div className={styles.center}>
          <p className={styles.clock}>{time.formatClock(now)}</p>
          {working && (
            <p role="timer">
              Working{" "}
              <strong className={styles.timer}>
                {time.formatTimer(totals!.worked)}
              </strong>
            </p>
          )}
          {!record && !onLeave && !isRestDay && (
            <p className={styles.warning}>You haven't clocked in today.</p>
          )}

          {!record && (
            <Button onClick={() => run("clock-in")} disabled={clock.isPending}>
              Clock in
            </Button>
          )}
          {working && !confirming && (
            <Button
              onClick={() => setConfirming(true)}
              disabled={clock.isPending}
            >
              Clock out
            </Button>
          )}
          {working && confirming && (
            <div className={styles.confirm}>
              <p>Clock out now?</p>
              <Button onClick={() => setConfirming(false)}>Cancel</Button>
              <Button onClick={() => run("clock-out")}>Confirm</Button>
            </div>
          )}
          {record?.clockOutAt && <p>You're done for today.</p>}
          {clock.error && (
            <p className={styles.warning} role="alert">
              {clock.error.message}
            </p>
          )}
        </div>
      </SystemWindow>
      <dl className={styles.summary}>
        <dt>Clock in</dt>
        <dd>{record ? time.formatTime(record.clockInAt) : "--"}</dd>
        <dt>Clock out</dt>
        <dd>
          {record?.clockOutAt ? time.formatTime(record.clockOutAt) : "--"}
        </dd>
        <dt>Working</dt>
        <dd>{totals ? time.formatDuration(totals.worked) : "--"}</dd>
        {totals && totals.lateMinutes > 0 && (
          <>
            <dt className={styles.warning}>Late</dt>
            <dd className={styles.warning}>{totals.lateMinutes} mins</dd>
          </>
        )}
        {totals && totals.overtime >= 60 && (
          <>
            <dt>OT today</dt>
            <dd>{time.formatDuration(totals.overtime)}</dd>
          </>
        )}
      </dl>
    </>
  );
}
