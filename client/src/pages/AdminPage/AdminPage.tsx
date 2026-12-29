import { useState } from "react";
import { usePending, type PendingCorrection, type PendingLeave } from "../../hooks/useAdmin";
import styles from "./AdminPage.module.scss";
import { formatTime } from "../../lib/time";
import { ReviewCard } from "../../components/ReviewCard/ReviewCard";
import { HolidayManager } from "../../components/HolidayManager/HolidayManager";
import { OfficeSettings } from "../../components/OfficeSetting/OfficeSetting";

const tabs = ["Leave", "Corrections", "Holidays", "Office"] as const;

export function AdminPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Leave");
  const leaves = usePending<PendingLeave>("leaves");
  const corrections = usePending<PendingCorrection>("corrections");
  const active = tab === "Leave" ? leaves : corrections;

  return (
    <>
      <h2>Admin</h2>
      <div className={styles.tabs}>
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Holidays" ? (
        <HolidayManager />
      ) : 
        tab ==="Office"?(
          <>
            <OfficeSettings/>
          </>
        )
      :(
        <>
          {active.isPending && <p>Loading ...</p>}
          {active.error && (
            <p className={styles.error} role="alert">
              {active.error.message}
            </p>
          )}
          {active.data?.length === 0 && <p>Nothing waiting for review.</p>}
        </>
      )}
      {tab==="Leave" && leaves.data?.map((r)=>(
        <ReviewCard key={r.id} kind="leaves" id={r.id}>
          <strong>{r.user.name} ({r.user.employeeNo})</strong>
          <p>{r.type} · {r.days} day(s): {r.startDate} to {r.endDate}</p>
          <p>{r.reason}</p>
        </ReviewCard>
      ))}
           {tab === "Corrections" && corrections.data?.map((r) => (
        <ReviewCard key={r.id} kind="corrections" id={r.id}>
          <strong>{r.user.name} ({r.user.employeeNo})</strong>
          <p>{r.workDate}: {formatTime(r.clockInAt)} – {r.clockOutAt ? formatTime(r.clockOutAt) : "--"}</p>
          <p>{r.reason}</p>
        </ReviewCard>
      ))}
    </>
  );
}
