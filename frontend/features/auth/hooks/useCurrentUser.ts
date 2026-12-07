
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { getCurrentUser } from "../auth.api";
import { authKeys } from "../auth.keys";

export default function useCurrentUser() {
  const pathname = usePathname();

  // Public pages should not automatically check authentication.
  const publicRoutes = ["/", "/login", "/register"];

  const isPublicRoute = publicRoutes.includes(pathname);

  return useQuery({
    queryKey: authKeys.currentUser(),
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !isPublicRoute,
  });
}
