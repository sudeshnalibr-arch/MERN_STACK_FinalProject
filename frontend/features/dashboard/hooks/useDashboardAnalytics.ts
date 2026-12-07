
import { useQuery } from "@tanstack/react-query";

import { getDashboardAnalytics } from "../dashboard.api";
import { dashboardKeys } from "../dashboard.keys";

import type { DashboardRole } from "../dashboard.types";

export function useDashboardAnalytics(
  role: DashboardRole,
  enabled = true
) {
  return useQuery({
    queryKey: dashboardKeys.role(role),
    queryFn: () => getDashboardAnalytics(role),
    staleTime: 60 * 1000,
    enabled,
  });
}
