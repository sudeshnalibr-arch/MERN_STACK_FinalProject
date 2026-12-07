
import { useQuery } from "@tanstack/react-query";

import { getAIInterview } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useAIInterview(id: string) {
  return useQuery({
    queryKey: aiInterviewKeys.detail(id),
    queryFn: () => getAIInterview(id),
    enabled: Boolean(id),
  });
}
