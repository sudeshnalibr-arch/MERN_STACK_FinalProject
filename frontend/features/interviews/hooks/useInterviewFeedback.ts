import { useQuery } from "@tanstack/react-query";
import { getInterviewFeedback } from "../interview.api";

export function useInterviewFeedback(interviewId: string, enabled = true) {
  return useQuery({
    queryKey: ["interview-feedback", interviewId],
    queryFn: () => getInterviewFeedback(interviewId),
    enabled: Boolean(interviewId) && enabled,
  });
}