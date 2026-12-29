import { useState } from "react";
import { queuedRecords, recordOffline } from "../../lib/offline";
import { toDateKey } from "../../lib/time";
import { Button } from "../../components/Button/Button";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";

export function OfflinePage({
  user,
  onRetry,
}: {
  user: { id: string; name: string };
  onRetry: () => void;
}) {
  const find = () =>
    queuedRecords(user.id).find((r) => r.workDate === toDateKey(new Date()));
  const [record, setRecord] = useState(find);

  const save = (action: "clockIn" | "clockOut") => {
    recordOffline(user.id, action);
    setRecord(find());
  };

  return (
    <main className="screen">
      <SystemWindow title="Offline mode">
        <p>{user.name}, records saved now need admin approval.</p>
        <p>Clock in: {record?.clockIn ?? "--"}</p>
        <p>Clock out: {record?.clockOut ?? "--"}</p>
        {record && <p role="status">Attendance saved offline</p>}
      </SystemWindow>
      <Button
        onClick={() => save("clockIn")}
        disabled={Boolean(record?.clockIn)}
      >
        Clock in
      </Button>
      <Button onClick={() => save("clockOut")}>Clock out</Button>
      <Button onClick={onRetry}>Try to reconnect</Button>
    </main>
  );
}
