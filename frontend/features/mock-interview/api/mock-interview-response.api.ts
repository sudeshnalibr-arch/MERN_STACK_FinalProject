import axiosInstance from "@/lib/axios";

import type {
  InterviewResponse,
} from "../mock-interview.types";

interface MockInterviewResponsesApiResponse {
  success: boolean;
  message: string;
  data: InterviewResponse[];
}

export const getMockInterviewResponses = async (
  sessionId: string
): Promise<InterviewResponse[]> => {
  const response =
    await axiosInstance.get<MockInterviewResponsesApiResponse>(
      `/mock-interviews/${sessionId}/responses`
    );

  return response.data.data;
};