import { useState } from "react";
import { formatDay, formatDuration, formatTime, toDateKey } from "../../lib/time";
import {
  HistoryRecord,
  useCorrections,
  useHistory,
} from "../../hooks/useHistory";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";
import { CorrectionForm } from "../../components/CorrectionForm/CorrectionForm";
import { Button } from "../../components/Button/Button";
import styles from "./HistoryPage.module.scss";
import { Field } from "../../components/FormField/Field";
import { Link } from "react-router";

type Range = "week" | "month" | "custom";

const labels: Record<Range, string> = {
  week: "This week",
  month: "This month",
  custom: "Custom",
};

function weekStart(today: string) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

const duration = (minutes: number | null) =>
  minutes === null ? "--" : formatDuration(minutes * 60);

export function HistoryPage() {
  const today = toDateKey(new Date());
  const [range, setRange] = useState<Range>("month");
  const [custom, setCustom] = useState({ from: today, to: today });
  const [correction, setCorrection] = useState<Partial<
    Record<"workDate" | "clockIn" | "clockOut", string>
  > | null>(null);

  const from =
    range === "week"
      ? weekStart(today)
      : range === "month"
        ? `${today.slice(0, 7)}-01`
        : custom.from;
  const to = range === "custom" ? custom.to : today;
  const history = useHistory(from, to);
  const corrections = useCorrections();

  
  const edit = (r: HistoryRecord) =>
    setCorrection({
      workDate: r.workDate,
      clockIn: formatTime(r.clockInAt),
      clockOut: r.clockOutAt ? formatTime(r.clockOutAt) : "",
    });

  if (correction) {
    return (
      <SystemWindow title="Correction request">
        <CorrectionForm initial={correction} onClose={() => setCorrection(null)} />
      </SystemWindow>
    );
  }
  
  return (
    <>
      <Link to ="/report">View monthly report</Link>
      <div className={styles.filters}>
        {(Object.keys(labels) as Range[]).map((key) => (
          <button key={key} aria-pressed={range === key} onClick={() => setRange(key)}>{labels[key]}</button>
        ))}
      </div>
      {range === "custom" && (
        <>
          <Field label="From" type="date" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
          <Field label="To" type="date" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
        </>
      )}

      {
        Boolean(history.data?.records?.length) && (
          <div className={styles.export}>
            {
              ["csv","pdf"].map((format)=>(
                <a key={format} href={`/api/attendance/export?format=${format}&from=${from}&to=${to}`} download>
                  Export {format.toUpperCase()}
                </a>
              ))
            }
          </div>
        )
      }

      {history.isLoading && <p>Loading...</p>}
      {history.error && <p role="alert">{history.error.message}</p>}
      {history.data?.records.length === 0 && <p>No records in this period.</p>}

      {history.data?.records.map((r) => (
        <details key={r.id} className={styles.record}>
          <summary>
            <strong>{formatDay(new Date(r.workDate))}</strong>
            <span>{formatTime(r.clockInAt)} – {r.clockOutAt ? formatTime(r.clockOutAt) : "--"}</span>
            {r.lateMinutes > 0 && <span className={styles.late}>Late {r.lateMinutes}m</span>}
          </summary>
          <p>Working: {duration(r.workedMinutes)}</p>
          <p>Overtime: {duration(r.overtimeMinutes)}</p>
          <Button onClick={() => edit(r)}>Request correction</Button>
        </details>
      ))}

      <Button onClick={() => setCorrection({})}>Missed a day? Add request</Button>

      {Boolean(corrections.data?.length) && (
        <section className={styles.requests}>
          <h2>My requests</h2>
          {corrections.data!.map((c) => (
            <p key={c.id}>
              {c.workDate}: <strong data-status={c.status}>{c.status}</strong>
              {c.reviewNote && ` (${c.reviewNote})`}
            </p>
          ))}
        </section>
      )}
    </>
  );
}


