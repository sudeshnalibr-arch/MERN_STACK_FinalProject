import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useCancelInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelInterview,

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