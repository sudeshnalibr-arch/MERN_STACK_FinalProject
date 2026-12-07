
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAssessment } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";
import type { AssessmentFormData } from "../assessment.types";

export function useCreateAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AssessmentFormData) => createAssessment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assessmentKeys.lists(),
      });
    },
  });
}
