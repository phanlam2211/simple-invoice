"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { App } from "antd";
import { loginRequest, logoutRequest } from "./api";
import { useAuthStore } from "./store";
import { toApiError } from "@/lib/client/axios";
import type { LoginInput } from "@/lib/schemas/auth";

export function useLogin() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const { message } = App.useApp();

  return useMutation({
    mutationFn: (input: LoginInput) => loginRequest(input),
    onSuccess: (user) => {
      setUser(user);
      message.success("Signed in");
      router.replace("/invoices");
    },
    onError: (err) => {
      message.error(toApiError(err).message);
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation({
    mutationFn: () => logoutRequest(),
    onSuccess: () => {
      setUser(null);
      router.replace("/login");
    },
  });
}
