
import type { JobFilters } from "./job.types";

export const jobKeys = {
  all: ["jobs"] as const,

  lists: () => [...jobKeys.all, "list"] as const,

  list: (filters: JobFilters) =>
    [...jobKeys.lists(), filters] as const,

  details: () => [...jobKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...jobKeys.details(), id] as const,

  featured: () =>
    [...jobKeys.all, "featured"] as const,
};
