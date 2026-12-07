import { useQuery } from "@tanstack/react-query";

import { resumeApi } from "../resume.api";
import { resumeKeys } from "../resume.keys";

export default function useResumes() {
  return useQuery({
    queryKey: resumeKeys.myResumes(),

    queryFn: resumeApi.getMyResumes,

    staleTime: 5 * 60 * 1000,

    retry: false,
  });
}