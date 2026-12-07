
import { useQuery } from "@tanstack/react-query";

import { jobApi } from "../job.api";
import { jobKeys } from "../job.keys";
import type { JobFilters } from "../job.types";

export default function useJobs(filters: JobFilters = {}) {
  return useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => jobApi.getJobs(filters),
    staleTime: 60 * 1000,
  });
}
