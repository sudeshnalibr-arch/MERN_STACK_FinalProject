
import { useQuery } from "@tanstack/react-query";
import { getMyAssessmentAttempts } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";

export function useMyAssessmentAttempts(page = 1, limit = 10) {
  return useQuery({
    queryKey: assessmentKeys.myAttempts(page, limit),
    queryFn: () => getMyAssessmentAttempts(page, limit),
  });
}
