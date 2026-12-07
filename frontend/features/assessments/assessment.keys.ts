
import type { AssessmentFilters } from "./assessment.types";

export const assessmentKeys = {
  all: ["assessments"] as const,

  lists: () => [...assessmentKeys.all, "list"] as const,

  list: (filters?: AssessmentFilters) =>
    [...assessmentKeys.lists(), filters ?? {}] as const,

  details: () => [...assessmentKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...assessmentKeys.details(), id] as const,

  attempts: () => [...assessmentKeys.all, "attempts"] as const,

  myAttempts: (page = 1, limit = 10) =>
    [...assessmentKeys.attempts(), "mine", page, limit] as const,

  attemptResults: () =>
    [...assessmentKeys.all, "attempt-result"] as const,

  attemptResult: (attemptId: string) =>
    [...assessmentKeys.attemptResults(), attemptId] as const,
};
