import type { ApplicationFilters } from "./application.types";

export const applicationKeys = {
  all: ["applications"] as const,

  lists: () => [...applicationKeys.all, "list"] as const,

  list: (filters: ApplicationFilters) =>
    [...applicationKeys.lists(), filters] as const,

  myApplications: (filters: ApplicationFilters = {}) =>
    [...applicationKeys.all, "my", filters] as const,

  details: () => [...applicationKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...applicationKeys.details(), id] as const,
};