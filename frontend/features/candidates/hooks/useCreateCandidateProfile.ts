
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createCandidateProfile } from "../candidate.api";
import { candidateKeys } from "../candidate.keys";
import type { CandidateProfileData } from "../candidate.types";

export default function useCreateCandidateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CandidateProfileData) =>
      createCandidateProfile(data),

    onSuccess: (response) => {
      queryClient.setQueryData(
        candidateKeys.myProfile(),
        response
      );

      queryClient.invalidateQueries({
        queryKey: candidateKeys.all,
      });
    },
  });
}
