
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { jobApi } from "../job.api";
import { jobKeys } from "../job.keys";
import type { JobFormData } from "../job.types";

export default function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: JobFormData) =>
      jobApi.createJob(payload),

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
