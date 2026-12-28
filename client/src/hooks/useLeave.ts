import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type LeaveType = "ANNUAL" | "MEDICAL";

export interface Balance {
  type: LeaveType;
  entitled: number;
  used: number;
  pending: number;
  remaining: number;
}

export interface LeaveRequest {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  reviewNote: string | null;
}

export interface LeaveValues {
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

export function useLeave() {
  return useQuery({
    queryKey: ["leave"],
    queryFn: async () => {
      const [{ balances }, { requests }] = await Promise.all([
        api<{ balances: Balance[] }>("/leaves/balances"),
        api<{ requests: LeaveRequest[] }>("/leaves"),
      ]);
      return {balances,requests}
    },
  });
}

function useLeaveMutation<T>(mutationFn: (input: T) => Promise<unknown>){
    const client = useQueryClient()
    return useMutation({
        mutationFn,
       onSettled: () => client.invalidateQueries({ queryKey: ["leave"] }),
    })
}

export const useCreateLeave = () =>
  useLeaveMutation((values: LeaveValues) => api("/leaves", values, "POST"));

export const useCancelLeave = () =>
  useLeaveMutation((id: string) => api(`/leaves/${id}/cancel`, undefined, "POST"));