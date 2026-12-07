
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { addInterviewRound } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useAddInterviewRound() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof addInterviewRound>[1];
    }) => addInterviewRound(id, payload),

    onSuccess: (interview) => {
      queryClient.invalidateQueries({
        queryKey: interviewKeys.all,
      });

      queryClient.setQueryData(
        interviewKeys.detail(interview._id),
        interview
      );
    },
  });
}
