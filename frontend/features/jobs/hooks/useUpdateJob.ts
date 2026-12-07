
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { jobApi } from "../job.api";
import { jobKeys } from "../job.keys";
import type { JobFormData } from "../job.types";

interface UpdateJobVariables {
  id: string;
  payload: Partial<JobFormData>;
}

export default function useUpdateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateJobVariables) =>
      jobApi.updateJob(id, payload),

    onSuccess: (job) => {
      queryClient.setQueryData(
        jobKeys.detail(job._id),
        job
      );

      queryClient.invalidateQueries({
        queryKey: jobKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: jobKeys.featured(),
      });
    },
  });
}
