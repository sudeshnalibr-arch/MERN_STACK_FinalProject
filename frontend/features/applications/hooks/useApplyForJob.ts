import { useMutation, useQueryClient } from "@tanstack/react-query";

import { applicationApi } from "../application.api";
import { applicationKeys } from "../application.keys";

import type { ApplyForJobPayload } from "../application.types";

interface ApplyForJobVariables {
  jobId: string;
  payload: ApplyForJobPayload;
}

export function useApplyForJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, payload }: ApplyForJobVariables) =>
      applicationApi.applyForJob(jobId, payload),

    onSuccess: (application) => {
      queryClient.setQueryData(
        applicationKeys.detail(application._id),
        application
      );

      queryClient.invalidateQueries({
        queryKey: applicationKeys.all,
      });
    },
  });
}