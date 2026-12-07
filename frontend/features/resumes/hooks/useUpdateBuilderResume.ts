import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resumeBuilderApi } from "../api/resume-builder.api";
import { resumeKeys } from "../resume.keys";

import type {
  CreateBuilderResumePayload,
} from "../types/resume-builder.types";

interface UpdateResumeVariables {
  resumeId: string;
  payload: CreateBuilderResumePayload;
}

export function useUpdateBuilderResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      resumeId,
      payload,
    }: UpdateResumeVariables) =>
      resumeBuilderApi.updateResume(resumeId, payload),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: resumeKeys.myResumes(),
        }),

        queryClient.invalidateQueries({
          queryKey: ["resume", variables.resumeId],
        }),
      ]);
    },
  });
}