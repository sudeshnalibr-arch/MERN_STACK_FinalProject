
import axiosInstance from "@/lib/axios";

import type {
  CreateMockInterviewPayload,
  MockInterview,
  MockInterviewApiResponse,
  MockInterviewFilters,
  MockInterviewListApiResponse,
  MockInterviewListResponse,
   InterviewQuestionData,
  InterviewResponse,
  SubmitAnswerPayload,
} from "./mock-interview.types";

export const createMockInterview = async (
  payload: CreateMockInterviewPayload
): Promise<MockInterview> => {
  const { data } =
    await axiosInstance.post<MockInterviewApiResponse>(
      "/mock-interviews",
      payload
    );

  return data.data;
};

export const getMockInterviews = async (
  filters: MockInterviewFilters = {}
): Promise<MockInterviewListResponse> => {
  const { data } =
    await axiosInstance.get<MockInterviewListApiResponse>(
      "/mock-interviews",
      { params: filters }
    );

  return {
    sessions: data.data,
    pagination: data.pagination,
  };
};

export const getMockInterview = async (
  sessionId: string
): Promise<MockInterview> => {
  const { data } =
    await axiosInstance.get<MockInterviewApiResponse>(
      `/mock-interviews/${sessionId}`
    );

  return data.data;
};

export const startMockInterview = async (
  sessionId: string
): Promise<MockInterview> => {
  const { data } =
    await axiosInstance.patch<MockInterviewApiResponse>(
      `/mock-interviews/${sessionId}/start`
    );

  return data.data;
};

export const completeMockInterview = async (
  sessionId: string
): Promise<MockInterview> => {
  const { data } =
    await axiosInstance.patch<MockInterviewApiResponse>(
      `/mock-interviews/${sessionId}/complete`
    );

  return data.data;
};

export const cancelMockInterview = async (
  sessionId: string
): Promise<MockInterview> => {
  const { data } =
    await axiosInstance.patch<MockInterviewApiResponse>(
      `/mock-interviews/${sessionId}/cancel`
    );

  return data.data;
};

export const deleteMockInterview = async (
  sessionId: string
): Promise<void> => {
  await axiosInstance.delete(`/mock-interviews/${sessionId}`);
};


interface InterviewQuestionsApiResponse {
  success: boolean;
  message: string;
  data: InterviewQuestionData[];
}

interface InterviewResponseApiResponse {
  success: boolean;
  message: string;
  data: InterviewResponse;
}

interface InterviewResponsesApiResponse {
  success: boolean;
  message: string;
  data: InterviewResponse[];
}

export const getMockInterviewQuestions = async (
  sessionId: string
): Promise<InterviewQuestionData[]> => {
  const { data } =
    await axiosInstance.get<InterviewQuestionsApiResponse>(
      `/mock-interviews/${sessionId}/questions`
    );

  return data.data;
};

export const submitMockInterviewResponse = async (
  sessionId: string,
  payload: SubmitAnswerPayload
): Promise<InterviewResponse> => {
  const { data } =
    await axiosInstance.post<InterviewResponseApiResponse>(
      `/mock-interviews/${sessionId}/responses`,
      payload
    );

  return data.data;
};

export const getMockInterviewResponses = async (
  sessionId: string
): Promise<InterviewResponse[]> => {
  const { data } =
    await axiosInstance.get<InterviewResponsesApiResponse>(
      `/mock-interviews/${sessionId}/responses`
    );

  return data.data;
};
