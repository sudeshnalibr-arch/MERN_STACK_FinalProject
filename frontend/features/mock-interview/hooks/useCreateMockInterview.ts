"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createMockInterview } from "../mock-interview.api";
import { mockInterviewKeys } from "../mock-interview.keys";
import type { CreateMockInterviewPayload } from "../mock-interview.types";

export function useCreateMockInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMockInterviewPayload) =>
      createMockInterview(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: mockInterviewKeys.all,
      });
    },
  });
}