
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitAIAnswer } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useSubmitAIAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof submitAIAnswer>[1];
    }) => submitAIAnswer(id, payload),

    onSuccess: (interview) => {
      queryClient.setQueryData(
        aiInterviewKeys.detail(interview._id),
        interview
      );
    },
  });
}
