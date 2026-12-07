import { useAppSelector } from "@/store/hooks";
import useLogout from "@/features/auth/hooks/useLogout";

export function useAuth() {
  const { user, isAuthenticated, isLoading } =
    useAppSelector((state) => state.auth);

  const { logout, isLoggingOut } = useLogout();

  return {
    user,
    isAuthenticated,
    isLoading,
    role: user?.role ?? null,
    logout,
    isLoggingOut,
  };
}