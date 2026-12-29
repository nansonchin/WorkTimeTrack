import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { discardRecord, queuedRecords, syncRecords } from "../../lib/offline";
import { Button } from "../Button/Button";

export function SyncBanner({ userId }: { userId: string }) {
  const client = useQueryClient();
  const [message, setMessage] = useState("");
  const [waiting, setWaiting] = useState(() => queuedRecords(userId));

  const sync = useCallback(async () => {
    if (!queuedRecords(userId).length) {
      return;
    }
    const { sent, error } = await syncRecords(userId);
    setWaiting(queuedRecords(userId));
    setMessage(
      error || (sent ? "Sync success. Waiting for admin approval." : ""),
    );
    if(sent) client.invalidateQueries({queryKey:["corrections"]})
  }, [client, userId]);

  useEffect(()=>{
    void sync()
  },[])

   if (!message && !waiting.length) return null;

  return (
    <div role="status">
      <p>{message}</p>
      {waiting.map((r) => (
        <div key={r.workDate}>
          <p>Not synced: {r.workDate} ({r.clockIn ?? "--"} – {r.clockOut ?? "--"})</p>
          <Button onClick={() => { discardRecord(r); setWaiting(queuedRecords(userId)); setMessage(""); }}>Discard</Button>
        </div>
      ))}
      {waiting.length > 0 && <Button onClick={() => void sync()}>Retry sync</Button>}
    </div>
  );
}
