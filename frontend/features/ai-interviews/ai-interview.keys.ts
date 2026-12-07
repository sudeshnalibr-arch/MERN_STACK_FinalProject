
export const aiInterviewKeys = {
  all: ["ai-interviews"] as const,

  lists: () => [...aiInterviewKeys.all, "list"] as const,

  list: (page?: number) =>
    [...aiInterviewKeys.lists(), page] as const,

  details: () => [...aiInterviewKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...aiInterviewKeys.details(), id] as const,

  feedback: (id: string) =>
    [...aiInterviewKeys.detail(id), "feedback"] as const,
};
