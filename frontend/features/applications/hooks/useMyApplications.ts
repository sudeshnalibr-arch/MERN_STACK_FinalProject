import { useQuery } from "@tanstack/react-query";
import { applicationApi } from "../application.api";
import { applicationKeys } from "../application.keys";
import type { ApplicationFilters } from "../application.types";

export function useMyApplications(
  filters: ApplicationFilters = {}
) {
  return useQuery({
    queryKey: applicationKeys.myApplications(filters),
    queryFn: () => applicationApi.getMyApplications(filters),
    staleTime: 60 * 1000,
  });
}
