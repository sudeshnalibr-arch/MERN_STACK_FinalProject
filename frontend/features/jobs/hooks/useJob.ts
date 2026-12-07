
import { useQuery } from "@tanstack/react-query";

import { jobApi } from "../job.api";
import { jobKeys } from "../job.keys";

export default function useJob(id: string) {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: () => jobApi.getJob(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
  });
}
