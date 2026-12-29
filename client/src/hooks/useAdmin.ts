import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

interface Requester {
  id: string;
  reason: string;
  user: {
    name: string;
    employeeNo: string;
  };
}

export interface PendingLeave extends Requester {
  type: "ANNUAL" | "MEDICAL";
  startDate: string;
  endDate: string;
  days: number;
}

export interface PendingCorrection extends Requester {
  workDate: string;
  clockInAt: string;
  clockOutAt: string | null;
}

export type Kind = "leaves" | "corrections";

export function usePending<T>(kind: Kind) {
  return useQuery({
    queryKey: ["admin", kind],
    queryFn: async () =>
      (await api<{ requests: T[] }>(`/admin/${kind}?status=PENDING`)).requests,
  });
}

export function useReview(kind: Kind) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id: string;
      action: "approve" | "reject";
      note?: string;
    }) =>
      api(
        `/admin/${kind}/${input.id}/${input.action}`,
        { note: input.note },
        "POST",
      ),
    onSettled: () => client.invalidateQueries({ queryKey: ["admin", kind] }),
  });
}

export function useHolidays() {
  return useQuery({
    queryKey: ["admin", "holidays"],
    queryFn: async () =>
      (await api<{ holidays: { date: string; name: string }[] }>("/holidays"))
        .holidays,
  });
}

export function useHolidayActions() {
  const client = useQueryClient();
  const onSuccess = () => {
    client.invalidateQueries({ queryKey: ["admin", "holidays"] });
    client.invalidateQueries({ queryKey: ["day-info"] });
  };
  const add = useMutation({
    mutationFn: (holiday: { date: string; name: string }) =>
      api("/admin/holidays", holiday, "POST"),
    onSuccess,
  });
  const remove = useMutation({
    mutationFn: (date: string) =>
      api(`/admin/holidays/${date}`, undefined, "DELETE"),
    onSuccess,
  });
  return { add, remove };
}
