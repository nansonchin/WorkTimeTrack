import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export interface HistoryRecord {
  id: string;
  workDate: string;
  clockInAt: string;
  clockOutAt: string | null;
  lateMinutes: number;
  workedMinutes: number | null;
  overtimeMinutes: number | null;
}

export interface Correction {
  id: string;
  workDate: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNote: string | null;
}

export interface CorrectionValues {
  workDate: string;
  clockIn: string;
  clockOut?: string;
  reason: string;
}

export function useHistory(from: string, to: string) {
  return useQuery({
    queryKey: ["history", from, to],
    queryFn: () =>
      api<{ records: HistoryRecord[] }>(
        `/attendance/history?from=${from}&to=${to}`,
      ),
    enabled: Boolean(from && to && from <= to),
  });
}

export function useCorrections() {
  return useQuery({
    queryKey: ["corrections"],
    queryFn: async () =>
      (await api<{ requests: Correction[] }>("/corrections")).requests,
  });
}

export function useCreateCorrection() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: CorrectionValues) => api("/corrections", values, "POST"),
    onSuccess: () => client.invalidateQueries({ queryKey: ["corrections"] }),
  });
}

