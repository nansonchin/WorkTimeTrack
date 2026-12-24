import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export interface AttendanceRecord {
  clockInAt: string;
  clockOutAt: string | null;
}

interface Leave {
  status: string;
  startDate: string;
  endDate: string;
}

export function useToday() {
  return useQuery({
    queryKey: ["today"],
    queryFn: async () => {
      const data = await api<{
        record: AttendanceRecord | null;
        serverTime: string;
      }>("/attendance/today");
      return { ...data, offsetMs: Date.parse(data.serverTime) - Date.now() };
      
    },
    refetchInterval: 60_000,
  });
}

export function useDayInfo() {
  return useQuery({
    queryKey: ["day-info"],
    queryFn: async () => {
      const [{ requests }, { holidays }] = await Promise.all([
        api<{ requests: Leave[] }>("/leaves"),
        api<{ holidays: { date: string }[] }>("/holidays"),
      ]);
      return {
        leaves: requests.filter((r) => r.status === "APPROVED"),
        holidays,
      };
    },
  });
}

export function useClock() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (action: "clock-in" | "clock-out") =>
      api(`/attendance/${action}`, undefined, "POST"),
    onSettled: () => client.invalidateQueries({ queryKey: ["today"] }),
  });
}
