

import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";

import {
  getMockInterview,
  getMockInterviews,
  startMockInterview,
} from "../mock-interview.api";

import { mockInterviewKeys } from "../mock-interview.keys";

import type {
  MockInterviewFilters,
} from "../mock-interview.types";

export function useMockInterviews(
  filters: MockInterviewFilters = {}
) {
  return useQuery({
    queryKey: mockInterviewKeys.list(filters),
    queryFn: () => getMockInterviews(filters),
  });
}

export function useMockInterview(sessionId: string) {
  return useQuery({
    queryKey: mockInterviewKeys.detail(sessionId),
    queryFn: () => getMockInterview(sessionId),
    enabled: Boolean(sessionId),
  });
}

export function useStartMockInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      startMockInterview(sessionId),

    onSuccess: (updatedSession) => {
      queryClient.invalidateQueries({
        queryKey: mockInterviewKeys.detail(updatedSession._id),
      });

      queryClient.invalidateQueries({
        queryKey: mockInterviewKeys.all,
      });
    },
  });
}
