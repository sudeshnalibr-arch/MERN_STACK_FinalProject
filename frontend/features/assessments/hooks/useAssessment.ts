
import { useQuery } from "@tanstack/react-query";
import { getAssessment } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";

export function useAssessment(assessmentId: string) {
  return useQuery({
    queryKey: assessmentKeys.detail(assessmentId),
    queryFn: () => getAssessment(assessmentId),
    enabled: Boolean(assessmentId),
  });
}
