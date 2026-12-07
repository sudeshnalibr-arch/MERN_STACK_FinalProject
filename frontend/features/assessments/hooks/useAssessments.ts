
import { useQuery } from "@tanstack/react-query";
import { getAssessments } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";
import type { AssessmentFilters } from "../assessment.types";

export function useAssessments(filters: AssessmentFilters = {}) {
  return useQuery({
    queryKey: assessmentKeys.list(filters),
    queryFn: () => getAssessments(filters),
  });
}
