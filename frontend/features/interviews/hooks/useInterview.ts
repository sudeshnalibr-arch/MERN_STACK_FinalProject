
import { useQuery } from "@tanstack/react-query";

import { getInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useInterview(id: string) {
  return useQuery({
    queryKey: interviewKeys.detail(id),
    queryFn: () => getInterview(id),
    enabled: Boolean(id),
  });
}
