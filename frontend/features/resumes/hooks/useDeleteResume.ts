import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resumeApi } from "../resume.api";
import { resumeKeys } from "../resume.keys";

export default function useDeleteResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (resumeId: string) =>
      resumeApi.deleteResume(resumeId),

    onSuccess: (_, resumeId) => {
      queryClient.removeQueries({
        queryKey: resumeKeys.detail(resumeId),
      });

      queryClient.invalidateQueries({
        queryKey: resumeKeys.myResumes(),
      });
    },
  });
}