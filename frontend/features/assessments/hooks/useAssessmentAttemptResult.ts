
import { useQuery } from "@tanstack/react-query";
import { getAssessmentAttemptResult } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";

export function useAssessmentAttemptResult(attemptId: string) {
  return useQuery({
    queryKey: assessmentKeys.attemptResult(attemptId),
    queryFn: () => getAssessmentAttemptResult(attemptId),
    enabled: Boolean(attemptId),
  });
}
