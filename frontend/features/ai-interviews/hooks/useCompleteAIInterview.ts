
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { completeAIInterview } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useCompleteAIInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeAIInterview,

    onSuccess: (interview) => {
      queryClient.invalidateQueries({
        queryKey: aiInterviewKeys.all,
      });

      queryClient.setQueryData(
        aiInterviewKeys.detail(interview._id),
        interview
      );
    },
  });
}
