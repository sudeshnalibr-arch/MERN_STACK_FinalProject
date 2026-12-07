import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitInterviewFeedback } from "../interview.api";

export function useSubmitInterviewFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      interviewId,
      payload,
    }: {
      interviewId: string;
      payload: Parameters<typeof submitInterviewFeedback>[1];
    }) => submitInterviewFeedback(interviewId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["interview-feedback", variables.interviewId],
      });
    },
  });
}