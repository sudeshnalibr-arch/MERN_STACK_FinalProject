import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationApi } from "../application.api";
import { applicationKeys } from "../application.keys";
import type { UpdateApplicationStatusPayload } from "../application.types";

interface UpdateVariables {
  id: string;
  payload: UpdateApplicationStatusPayload;
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateVariables) =>
      applicationApi.updateStatus(id, payload),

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