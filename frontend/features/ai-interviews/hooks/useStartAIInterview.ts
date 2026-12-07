
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { startAIInterview } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useStartAIInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: startAIInterview,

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
