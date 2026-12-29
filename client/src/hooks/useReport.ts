import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

interface Report {
  summary: {
    workingDays: number;
    lateDays: number;
    absentDays: number;
    totalHours: number;
    overtimeHours: number;
  };
  weekly: { label: string; hours: number }[];
  monthly: { label: string; hours: number; overtime: number }[];
}

export function useReport(month: any) {
  return useQuery({
    queryKey: ["report", month],
    queryFn: () => api<Report>(`/reports/monthly?month=${month}`),
    enabled: Boolean(month),
  });
}
