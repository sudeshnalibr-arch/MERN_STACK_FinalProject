
import { useQuery } from "@tanstack/react-query";

import { getAIInterviews } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useAIInterviews(page = 1) {
  return useQuery({
    queryKey: aiInterviewKeys.list(page),
    queryFn: () => getAIInterviews(page),
  });
}
