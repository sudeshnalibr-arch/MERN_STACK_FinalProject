
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { startMockInterview } from "../mock-interview.api";
import { mockInterviewKeys } from "../mock-interview.keys";

export function useStartMockInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) =>
      startMockInterview(sessionId),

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
