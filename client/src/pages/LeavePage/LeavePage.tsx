import { useState } from "react";
import { useCancelLeave, useLeave } from "../../hooks/useLeave";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";
import { LeaveForm } from "../../components/LeaveForm/LeaveForm";
import styles from "./LeavePage.module.scss";
import { Button } from "../../components/Button/Button";

const names = { ANNUAL: "Annual Leave", MEDICAL: "Medical Leaves" };

export function LeavePage() {
  const leave = useLeave();
  const cancel = useCancelLeave();
  const [adding, setAdding] = useState(false);

  if (adding) {
    return (
      <SystemWindow title="Request leave">
        <LeaveForm onClose={() => setAdding(false)} />
      </SystemWindow>
    );
  }
  if (leave.isPending) return <p>Loading...</p>;
  if (leave.error) return <p role="alert">{leave.error.message}</p>;

  const { balances, requests } = leave.data;

  return (
    <>
      {balances.map((b) => {
        return (
          <SystemWindow key={b.type} title={names[b.type]}>
            <p className={styles.remaining}>
              {b.remaining} <small>days left</small>
            </p>
            <p className={styles.muted}>
              Total {b.entitled} · Used {b.used} · Pending {b.pending}
            </p>
          </SystemWindow>
        );
      })}
      <Button onClick={() => setAdding(true)}>Request Leave</Button>

     <h2>My requests</h2>
      {requests.length === 0 && <p className={styles.muted}>No requests yet.</p>}
      {cancel.error && <p className={styles.error} role="alert">{cancel.error.message}</p>}
      {requests.map((r) => (
        <article key={r.id} className={styles.card}>
          <strong>{names[r.type]} · {r.days} day(s)</strong>
          <p>{r.startDate} to {r.endDate}</p>
          <p data-status={r.status}>{r.status}{r.reviewNote && ` (${r.reviewNote})`}</p>
          {r.status === "PENDING" && (
            <Button onClick={() => cancel.mutate(r.id)} disabled={cancel.isPending}>Cancel request</Button>
          )}
        </article>
      ))}
    </>
  );
}
