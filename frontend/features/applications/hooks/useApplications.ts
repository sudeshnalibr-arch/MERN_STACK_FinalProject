import { useQuery } from "@tanstack/react-query";
import { applicationApi } from "../application.api";
import { applicationKeys } from "../application.keys";
import type { ApplicationFilters } from "../application.types";

export function useApplications(
  filters: ApplicationFilters = {}
) {
  return useQuery({
    queryKey: applicationKeys.list(filters),
    queryFn: () => applicationApi.getApplications(filters),
    staleTime: 60 * 1000,
  });
}