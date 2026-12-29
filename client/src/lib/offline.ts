import { api, ApiError } from "../api/client";
import { User } from "../hooks/useAuth";
import { formatClock, toDateKey } from "./time";

export interface OfflineRecord{
    userId:string;
    workDate:string;
    clockIn?:string;
    clockOut?:string;
}

const QUEUE="worktrack.offline";
const USER = "worktrack.user";

function read<T>(key:string,fallback:T):T{
     try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export const rememberUser=({id,name}:User)=>localStorage.setItem(USER, JSON.stringify({ id, name }));

export const forgetUser = () => localStorage.removeItem(USER);
export const rememberedUser = () => read<{ id: string; name: string } | null>(USER, null);

export const queuedRecords = (userId: string) =>
  read<OfflineRecord[]>(QUEUE, []).filter((r) => r.userId === userId);

const saveQueue =(records:OfflineRecord[])=>localStorage.setItem(QUEUE,JSON.stringify(records))

export function recordOffline(userId: string, action: "clockIn" | "clockOut") {
  const now = new Date();
  const workDate = toDateKey(now);
  const all = read<OfflineRecord[]>(QUEUE, []);
  let record = all.find((r) => r.userId === userId && r.workDate === workDate);
  if (!record) all.push((record = { userId, workDate }));
  if (action === "clockOut" || !record.clockIn) record[action] = formatClock(now).slice(0, 5);
  saveQueue(all);
}

export function discardRecord({ userId, workDate }: OfflineRecord) {
  saveQueue(read<OfflineRecord[]>(QUEUE, []).filter((r) => r.userId !== userId || r.workDate !== workDate));
}

export async function syncRecords(userId: string) {
  let sent = 0;
  let error = "";
  for (const record of queuedRecords(userId)) {
    const { workDate, clockIn, clockOut } = record;
    try {
      await api("/corrections/offline", { workDate, clockIn, clockOut }, "POST");
      discardRecord(record);
      sent += 1;
    } catch (e) {
      error = e instanceof ApiError ? `${workDate}: ${e.message}` : "Will retry when the connection returns";
    }
  }
  return { sent, error };
}
