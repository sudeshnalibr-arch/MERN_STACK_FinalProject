import axiosInstance from "@/lib/axios";

import type {
  InterviewFeedback,
  SubmitFeedbackData,
  FeedbackListResponse,
} from "./interview-feedback.types";

export const getInterviewFeedback = async (
  interviewId: string
): Promise<FeedbackListResponse> => {
  const { data } = await axiosInstance.get(
    `/interviews/${interviewId}/feedback`
  );

  return data;
};

export const getFeedbackDetails = async (
  feedbackId: string
): Promise<InterviewFeedback> => {
  const { data } = await axiosInstance.get(
    `/interview-feedback/${feedbackId}`
  );

  return data.feedback;
};

export const submitInterviewFeedback = async (
  interviewId: string,
  payload: SubmitFeedbackData
): Promise<InterviewFeedback> => {
  const { data } = await axiosInstance.post(
    `/interviews/${interviewId}/feedback`,
    payload
  );

  return data.feedback;
};

export const updateInterviewFeedback = async (
  feedbackId: string,
  payload: Partial<SubmitFeedbackData>
): Promise<InterviewFeedback> => {
  const { data } = await axiosInstance.patch(
    `/interview-feedback/${feedbackId}`,
    payload
  );

  return data.feedback;
};

export const getCandidateFeedback = async (
  candidateId: string
): Promise<FeedbackListResponse> => {
  const { data } = await axiosInstance.get(
    `/candidates/${candidateId}/feedback`
  );

  return data;
};