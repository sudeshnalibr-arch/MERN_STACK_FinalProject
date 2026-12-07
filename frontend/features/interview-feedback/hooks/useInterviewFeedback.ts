import { useQuery } from "@tanstack/react-query";

import { getInterviewFeedback } from "../interview-feedback.api";
import { feedbackKeys } from "../interview-feedback.keys";

export function useInterviewFeedback(interviewId: string) {
  return useQuery({
    queryKey: feedbackKeys.interview(interviewId),
    queryFn: () => getInterviewFeedback(interviewId),
    enabled: Boolean(interviewId),
  });
}