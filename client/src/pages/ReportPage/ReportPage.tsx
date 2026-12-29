import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./ReportPage.module.scss";
import { toDateKey } from "../../lib/time";
import { useState } from "react";
import { useReport } from "../../hooks/useReport";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";
import { monthLabel } from "../../lib/calendar";

const tooltip = { background: "#07142a", border: "1px solid #3fb8ff" };

function Chart({
  title,
  data,
  dataKey,
  line,
}: {
  title: string;
  data: object[];
  dataKey: string;
  line?: boolean;
}) {
  const Root = line ? LineChart : BarChart;
  return (
    <section className={styles.chart}>
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={180}>
        <Root data={data} margin={{ left: -24 }}>
          <CartesianGrid stroke="#1c3b60" vertical={false} />
          <XAxis dataKey="label" stroke="#8fb2cf" />
          <YAxis stroke="#8fb2cf" />
          <Tooltip contentStyle={tooltip} cursor={{ fill: "#12305a" }} />
          {line ? (
            <Line dataKey={dataKey} stroke="#3fb8ff" strokeWidth={2} />
          ) : (
            <Bar dataKey={dataKey} fill="#3fb8ff" />
          )}
        </Root>
      </ResponsiveContainer>
    </section>
  );
}

export function ReportPage() {
  const [month, setMonth] = useState(toDateKey(new Date()).slice(0, 7));
  const report = useReport(month);
  const summary = report.data?.summary;

  return (
    <>
      <label className={styles.picker}>
        Month
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </label>
      {report.isLoading && <p>Loading ...</p>}
      {report.error && <p role="alert">{report.error.message}</p>}

         {summary && (
        <>
          <SystemWindow title={monthLabel(month)}>
            <dl className={styles.summary}>
              <dt>Working days</dt><dd>{summary.workingDays}</dd>
              <dt>Late</dt><dd>{summary.lateDays}</dd>
              <dt>Absent</dt><dd>{summary.absentDays}</dd>
              <dt>Total hours</dt><dd>{summary.totalHours}h</dd>
              <dt>Overtime</dt><dd>{summary.overtimeHours}h</dd>
            </dl>
          </SystemWindow>
          <Chart title="Weekly hours" data={report.data!.weekly} dataKey="hours" />
          <Chart title="Monthly hours" data={report.data!.monthly} dataKey="hours" />
          <Chart title="Overtime trend" data={report.data!.monthly} dataKey="overtime" line />
        </>
      )}
    </>
  );
}
