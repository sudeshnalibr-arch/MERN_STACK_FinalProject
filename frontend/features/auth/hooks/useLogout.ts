"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { logoutUser } from "../auth.api";
import { useAppDispatch } from "@/store/hooks";
import { logout as logoutAction } from "@/store/slices/authSlice";

export default function useLogout() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const router = useRouter();

  const logoutMutation = useMutation({
    mutationFn: logoutUser,

    onSettled: () => {
      // Clear authenticated user from Redux.
      dispatch(logoutAction());

      // Remove cached user-specific data.
      queryClient.clear();

      // Redirect to login.
      router.replace("/login");
      router.refresh();
    },
  });

  return {
    logout: () => logoutMutation.mutate(),
    logoutAsync: () => logoutMutation.mutateAsync(),
    isLoggingOut: logoutMutation.isPending,
  };
}