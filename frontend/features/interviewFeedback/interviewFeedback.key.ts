
export const interviewFeedbackKeys = {
  all: ["interviewFeedback"] as const,

  lists: () => [...interviewFeedbackKeys.all, "list"] as const,

  candidateFeedback: () =>
    [...interviewFeedbackKeys.all, "candidate"] as const,

  mySubmissions: () =>
    [...interviewFeedbackKeys.all, "my-submissions"] as const,

  byInterview: (interviewId: string) =>
    [...interviewFeedbackKeys.all, "interview", interviewId] as const,

  byJob: (jobId: string) =>
    [...interviewFeedbackKeys.all, "job", jobId] as const,

  detail: (feedbackId: string) =>
    [...interviewFeedbackKeys.all, "detail", feedbackId] as const,
};
