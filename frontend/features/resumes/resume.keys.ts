export const resumeKeys = {
  all: ["resumes"] as const,

  lists: () => [...resumeKeys.all, "list"] as const,

  myResumes: () => [...resumeKeys.lists(), "me"] as const,

  details: () => [...resumeKeys.all, "detail"] as const,

  detail: (resumeId: string) =>
    [...resumeKeys.details(), resumeId] as const,
};