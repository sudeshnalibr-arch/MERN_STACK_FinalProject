
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { generateAIQuestions } from "../ai-interview.api";
import { aiInterviewKeys } from "../ai-interview.keys";

export function useGenerateAIQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateAIQuestions,

    onSuccess: (interview) => {
      queryClient.setQueryData(
        aiInterviewKeys.detail(interview._id),
        interview
      );
    },
  });
}
