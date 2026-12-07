import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resumeApi } from "../resume.api";
import { resumeKeys } from "../resume.keys";

export default function useUploadResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) =>
      resumeApi.uploadResume(file),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: resumeKeys.myResumes(),
      });
    },
  });
}