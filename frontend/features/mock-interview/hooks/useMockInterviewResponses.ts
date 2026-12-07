import { useQuery } from "@tanstack/react-query";

import { getMockInterviewResponses } from "../api/mock-interview-response.api";

export const useMockInterviewResponses = (sessionId: string) => {
  return useQuery({
    queryKey: ["mock-interviews", sessionId, "responses"],
    queryFn: () => getMockInterviewResponses(sessionId),
    enabled: Boolean(sessionId),
  });
};