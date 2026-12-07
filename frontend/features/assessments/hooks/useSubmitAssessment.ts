import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitAssessment } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";
import type { SubmitAssessmentPayload } from "../assessment.types";

interface SubmitVariables {
  attemptId: string;
  payload: SubmitAssessmentPayload;
}

export function useSubmitAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ attemptId, payload }: SubmitVariables) =>
      submitAssessment(attemptId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: assessmentKeys.attemptResult(variables.attemptId),
      });

      queryClient.invalidateQueries({
        queryKey: assessmentKeys.attempts(),
      });

      queryClient.invalidateQueries({
        queryKey: assessmentKeys.lists(),
      });
    },
  });
}