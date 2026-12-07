
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useDeleteInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteInterview,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: interviewKeys.all,
      });
    },
  });
}
