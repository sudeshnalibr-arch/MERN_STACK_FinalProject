import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resumeApi } from "../resume.api";
import { resumeKeys } from "../resume.keys";

export default function useParseResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (resumeId: string) =>
      resumeApi.parseResume(resumeId),

    onSuccess: (resume) => {
      queryClient.setQueryData(
        resumeKeys.detail(resume._id),
        resume
      );

      queryClient.invalidateQueries({
        queryKey: resumeKeys.myResumes(),
      });
    },
 });
}