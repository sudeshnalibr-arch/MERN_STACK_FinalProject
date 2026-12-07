import { useQuery } from "@tanstack/react-query";
import { applicationApi } from "../application.api";
import { applicationKeys } from "../application.keys";

export function useApplication(id: string) {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () => applicationApi.getApplication(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}
