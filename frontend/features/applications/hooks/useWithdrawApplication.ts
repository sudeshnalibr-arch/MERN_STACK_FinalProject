import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationApi } from "../application.api";
import { applicationKeys } from "../application.keys";

export function useWithdrawApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: applicationApi.withdrawApplication,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: applicationKeys.all,
      });
    },
  });
}