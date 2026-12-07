
import axiosInstance from "@/lib/axios";

import type {
  Interview,
  InterviewFilters,
  InterviewListResponse,
  CreateInterviewData,
  AddInterviewRoundData,
  InterviewFeedbackData,
} from "./interview.types";

export const getInterviews = async (
  filters?: InterviewFilters
): Promise<InterviewListResponse> => {
  const { data } = await axiosInstance.get("/interviews", {
    params: filters,
  });

  return {
    interviews: data.data,
    total: data.pagination.totalInterviews,
    page: data.pagination.currentPage,
    totalPages: data.pagination.totalPages,
  };
};

export const getInterview = async (
  id: string
): Promise<Interview> => {
  const { data } = await axiosInstance.get(`/interviews/${id}`);

  return data.data;
};

export const createInterview = async (
  payload: CreateInterviewData
): Promise<Interview> => {
  const { data } = await axiosInstance.post("/interviews", payload);

  return data.data;
};

export const updateInterview = async (
  id: string,
  payload: Partial<CreateInterviewData>
): Promise<Interview> => {
  const { data } = await axiosInstance.patch(
    `/interviews/${id}`,
    payload
  );

  return data.data;
};

export const deleteInterview = async (
  id: string
): Promise<void> => {
  await axiosInstance.delete(`/interviews/${id}`);
};

export const addInterviewRound = async (
  id: string,
  payload: AddInterviewRoundData
): Promise<Interview> => {
  const { data } = await axiosInstance.post(
    `/interviews/${id}/rounds`,
    payload
  );

  return data.interview;
};
export const confirmInterview = async (
  id: string
): Promise<Interview> => {
  const { data } = await axiosInstance.patch(
    `/interviews/${id}/confirm`
  );

  return data.interview;
};

export const cancelInterview = async (
  id: string
): Promise<Interview> => {
  const { data } = await axiosInstance.patch(
    `/interviews/${id}/cancel`
  );

  return data.interview;
};

export const completeInterview = async (
  id: string
): Promise<Interview> => {
  const { data } = await axiosInstance.patch(
    `/interviews/${id}/complete`
  );

  return data.data;
};


export interface SubmitInterviewFeedbackPayload {
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  comments?: string;
  recommendation: "strong-hire" | "hire" | "hold" | "reject";
}

export const submitInterviewFeedback = async (
  interviewId: string,
  payload: SubmitInterviewFeedbackPayload
) => {
  const { data } = await axiosInstance.post(
    `/feedback/interviews/${interviewId}`,
    payload
  );

  return data.data;
};

export const getInterviewFeedback = async (
  interviewId: string
) => {
  const { data } = await axiosInstance.get(
    `/feedback/interviews/${interviewId}`
  );

  return data.data;
};

export const updateInterviewFeedback = async (
  feedbackId: string,
  payload: Partial<SubmitInterviewFeedbackPayload>
) => {
  const { data } = await axiosInstance.patch(
    `/feedback/${feedbackId}`,
    payload
  );

  return data.data;
};


export const getCandidateOfficialMessage = async (
  interviewId: string
) => {
  const response = await axiosInstance.get(
    `/interviews/${interviewId}/official-message`
  );

  return response.data.data;
};

export const updateOfficialMessage = async (
  interviewId: string,
  officialMessage: string
) => {
  const response = await axiosInstance.patch(
    `/interviews/${interviewId}/official-message`,
    { officialMessage }
  );

  return response.data.data;
};
