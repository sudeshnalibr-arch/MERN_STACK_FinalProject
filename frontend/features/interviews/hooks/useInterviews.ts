
import { useQuery } from "@tanstack/react-query";

import { getInterviews } from "../interview.api";
import { interviewKeys } from "../interview.keys";
import type { InterviewFilters } from "../interview.types";

export function useInterviews(filters?: InterviewFilters) {
  return useQuery({
    queryKey: interviewKeys.list(filters),
    queryFn: () => getInterviews(filters),
  });
}
