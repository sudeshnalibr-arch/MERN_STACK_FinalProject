import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resumeBuilderApi } from "../api/resume-builder.api";
import { resumeKeys } from "../resume.keys";

import type {
  CreateBuilderResumePayload,
} from "../types/resume-builder.types";

export function useCreateBuilderResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBuilderResumePayload) =>
      resumeBuilderApi.createResume(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: resumeKeys.myResumes(),
      });
    },
  });
}