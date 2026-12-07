
import axiosInstance from "@/lib/axios";

import type {
  AIInterview,
  AIInterviewListResponse,
  StartAIInterviewData,
  SubmitAIAnswerData,
} from "./ai-interview.types";

export const getAIInterviews = async (
  page = 1
): Promise<AIInterviewListResponse> => {
  const { data } = await axiosInstance.get("/ai-interviews", {
    params: { page },
  });

  return data;
};

export const getAIInterview = async (
  id: string
): Promise<AIInterview> => {
  const { data } = await axiosInstance.get(`/ai-interviews/${id}`);

  return data.interview;
};

export const startAIInterview = async (
  payload: StartAIInterviewData
): Promise<AIInterview> => {
  const { data } = await axiosInstance.post(
    "/ai-interviews/start",
    payload
  );

  return data.interview;
};

export const generateAIQuestions = async (
  id: string
): Promise<AIInterview> => {
  const { data } = await axiosInstance.post(
    `/ai-interviews/${id}/generate-questions`
  );

  return data.interview;
};

export const submitAIAnswer = async (
  id: string,
  payload: SubmitAIAnswerData
): Promise<AIInterview> => {
  const { data } = await axiosInstance.post(
    `/ai-interviews/${id}/answers`,
    payload
  );

  return data.interview;
};

export const completeAIInterview = async (
  id: string
): Promise<AIInterview> => {
  const { data } = await axiosInstance.post(
    `/ai-interviews/${id}/complete`
  );

  return data.interview;
};

export const getAIFeedback = async (
  id: string
) => {
  const { data } = await axiosInstance.get(
    `/ai-interviews/${id}/feedback`
  );

  return data.feedback;
};
