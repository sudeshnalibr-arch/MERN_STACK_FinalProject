
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { completeMockInterview } from "../mock-interview.api";
import { mockInterviewKeys } from "../mock-interview.keys";

export function useCompleteMockInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) =>
      completeMockInterview(sessionId),

    onSuccess: (session) => {
      queryClient.setQueryData(
        mockInterviewKeys.detail(session._id),
        session
      );

      queryClient.invalidateQueries({
        queryKey: mockInterviewKeys.lists(),
      });
    },
  });
}
