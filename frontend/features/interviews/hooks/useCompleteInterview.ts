import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useCompleteInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeInterview,

    onSuccess: (interview) => {
      queryClient.setQueryData(
        interviewKeys.detail(interview._id),
        interview
      );

      queryClient.invalidateQueries({
        queryKey: interviewKeys.lists(),
      });
    },
  });
}