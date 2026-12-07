import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createInterview } from "../interview.api";
import { interviewKeys } from "../interview.keys";

export function useCreateInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createInterview,

    onSuccess: () => {
      toast.success("Interview scheduled successfully!");

      queryClient.invalidateQueries({
        queryKey: interviewKeys.all,
      });
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to schedule interview"
      );
    },
  });
}