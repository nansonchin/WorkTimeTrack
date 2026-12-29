import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "../api/client";

export interface User {
  name: string;
  employeeNo: string;
  email:string;
  department:string;
  position:string;
  role: "EMPLOYEE" | "ADMIN";
}

export interface LoginValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        return (await api<{ user: User }>("/auth/me")).user;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
      }
    },
    retry: false,
  });
}

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginValues) =>
      api<{ user: User }>("/auth/login", values, "POST"),
    onSuccess: ({ user }) => client.setQueryData(["me"], user),
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api("/auth/logout", undefined, "POST"),
    onSuccess: () => {
      client.setQueryData(["me"], null);
      client.removeQueries({
        predicate: (query) => query.queryKey[0] !== "me",
      });
    },
  });
}

export function useChangePassword(){
  return useMutation({
    mutationFn:(values:{currentPassword:string;newPassword:string})=>
      api("/auth/change-password",values,"POST")
  })
}
