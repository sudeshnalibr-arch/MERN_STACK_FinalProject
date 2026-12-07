
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateAssessment } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";
import type { AssessmentFormData } from "../assessment.types";

interface UpdateAssessmentVariables {
  id: string;
  payload: Partial<AssessmentFormData>;
}

export function useUpdateAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateAssessmentVariables) =>
      updateAssessment(id, payload),

    onSuccess: (assessment) => {
      queryClient.invalidateQueries({
        queryKey: assessmentKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: assessmentKeys.detail(assessment._id),
      });
    },
  });
}
