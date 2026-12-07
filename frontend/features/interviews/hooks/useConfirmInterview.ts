import { useMutation, useQueryClient } from "@tanstack/react-query";
import { confirmInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useConfirmInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: confirmInterview,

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