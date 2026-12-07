import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitInterviewFeedback } from "../interview-feedback.api";
import { feedbackKeys } from "../interview-feedback.keys";

export function useSubmitFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      interviewId,
      payload,
    }: {
      interviewId: string;
      payload: Parameters<typeof submitInterviewFeedback>[1];
    }) => submitInterviewFeedback(interviewId, payload),

    onSuccess: (feedback, variables) => {
      queryClient.invalidateQueries({
        queryKey: feedbackKeys.interview(variables.interviewId),
      });

      queryClient.invalidateQueries({
        queryKey: feedbackKeys.candidate(feedback.candidateId),
      });
    },
  });
}