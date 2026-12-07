export const feedbackKeys = {
  all: ["interview-feedback"] as const,

  lists: () => [...feedbackKeys.all, "list"] as const,

  interview: (interviewId: string) =>
    [...feedbackKeys.all, "interview", interviewId] as const,

  candidate: (candidateId: string) =>
    [...feedbackKeys.all, "candidate", candidateId] as const,

  detail: (feedbackId: string) =>
    [...feedbackKeys.all, "detail", feedbackId] as const,
};