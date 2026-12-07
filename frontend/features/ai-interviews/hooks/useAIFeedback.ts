
import { useQuery } from "@tanstack/react-query";

import { getAIFeedback } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useAIFeedback(id: string) {
  return useQuery({
    queryKey: aiInterviewKeys.feedback(id),
    queryFn: () => getAIFeedback(id),
    enabled: Boolean(id),
  });
}
