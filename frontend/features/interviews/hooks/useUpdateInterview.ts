
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useUpdateInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateInterview>[1];
    }) => updateInterview(id, payload),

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
