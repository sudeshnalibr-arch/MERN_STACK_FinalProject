
import { useQuery } from "@tanstack/react-query";

import { getMyCandidateProfile } from "../candidate.api";
import { candidateKeys } from "../candidate.keys";

export default function useCandidateProfile() {
  return useQuery({
    queryKey: candidateKeys.myProfile(),
    queryFn: getMyCandidateProfile,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
