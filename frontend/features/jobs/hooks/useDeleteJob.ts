
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { jobApi } from "../job.api";
import { jobKeys } from "../job.keys";

export default function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobApi.deleteJob(id),

    onSuccess: (_response, id) => {
      queryClient.removeQueries({
        queryKey: jobKeys.detail(id),
      });

      queryClient.invalidateQueries({
        queryKey: jobKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: jobKeys.featured(),
      });
    },
  });
}
