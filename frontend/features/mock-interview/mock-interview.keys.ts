
import type { MockInterviewFilters } from "./mock-interview.types";

export const mockInterviewKeys = {
  all: ["mock-interviews"] as const,

  lists: () =>
    [...mockInterviewKeys.all, "list"] as const,

  list: (filters: MockInterviewFilters) =>
    [...mockInterviewKeys.lists(), filters] as const,

  details: () =>
    [...mockInterviewKeys.all, "detail"] as const,

  detail: (sessionId: string) =>
    [...mockInterviewKeys.details(), sessionId] as const,
};
