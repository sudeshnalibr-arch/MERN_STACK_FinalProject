
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import useCurrentUser from "@/features/auth/hooks/useCurrentUser";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";

export default function AuthInitializer() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register";

  const {
    data: user,
    isSuccess,
    isError,
  } = useCurrentUser();

  useEffect(() => {
    if (isAuthPage) return;

    if (isSuccess && user) {
      dispatch(setUser(user));
    }

    if (isError) {
      dispatch(setUser(null));
    }
  }, [isSuccess, isError, user, dispatch, isAuthPage]);

  return null;
}
