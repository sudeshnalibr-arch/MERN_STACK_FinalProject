
import { useQuery } from "@tanstack/react-query";

import { getCandidates } from "../candidate.api";
import { candidateKeys } from "../candidate.keys";
import type { CandidateFilters } from "../candidate.types";

export default function useCandidates(filters: CandidateFilters = {}) {
  return useQuery({
    queryKey: candidateKeys.list(filters),
    queryFn: () => getCandidates(filters),
    staleTime: 60 * 1000,
  });
}
