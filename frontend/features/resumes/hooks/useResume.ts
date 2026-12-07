
import { useQuery } from "@tanstack/react-query";

import { resumeApi } from "../resume.api";
import { resumeKeys } from "../resume.keys";

export default function useResume(resumeId: string) {
  return useQuery({
    queryKey: resumeKeys.detail(resumeId),

    queryFn: () => resumeApi.getResumeById(resumeId),

    enabled: Boolean(resumeId),

    staleTime: 5 * 60 * 1000,

    retry: false,
  });
}
