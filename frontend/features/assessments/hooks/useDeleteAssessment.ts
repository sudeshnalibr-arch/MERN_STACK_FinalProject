
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAssessment } from "../assessment.api";
import { assessmentKeys } from "../assessment.keys";

export function useDeleteAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAssessment,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: assessmentKeys.lists(),
      });
    },
  });
}
