import { useQuery } from "@tanstack/react-query";

import { getCandidateFeedback } from "../interview-feedback.api";
import { feedbackKeys } from "../interview-feedback.keys";

export function useCandidateFeedback(candidateId: string) {
  return useQuery({
    queryKey: feedbackKeys.candidate(candidateId),
    queryFn: () => getCandidateFeedback(candidateId),
    enabled: Boolean(candidateId),
  });
}