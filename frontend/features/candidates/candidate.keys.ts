
import type { CandidateFilters } from "./candidate.types";

export const candidateKeys = {
  all: ["candidates"] as const,

  profiles: () => [...candidateKeys.all, "profile"] as const,

  myProfile: () => [...candidateKeys.profiles(), "me"] as const,

  detail: (userId: string) =>
    [...candidateKeys.profiles(), userId] as const,

  lists: () => [...candidateKeys.all, "list"] as const,

  list: (filters: CandidateFilters) =>
    [...candidateKeys.lists(), filters] as const,
};
