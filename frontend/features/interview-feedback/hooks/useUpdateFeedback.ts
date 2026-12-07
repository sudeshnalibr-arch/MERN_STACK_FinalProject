import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateInterviewFeedback } from "../interview-feedback.api";
import { feedbackKeys } from "../interview-feedback.keys";

export function useUpdateFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      feedbackId,
      payload,
    }: {
      feedbackId: string;
      payload: Parameters<typeof updateInterviewFeedback>[1];
    }) => updateInterviewFeedback(feedbackId, payload),

    onSuccess: (feedback) => {
      queryClient.invalidateQueries({
        queryKey: feedbackKeys.all,
      });

      queryClient.setQueryData(
        feedbackKeys.detail(feedback._id),
        feedback
      );
    },
  });
}