
import axiosInstance from "@/lib/axios";

import type {
  InterviewFeedback,
  InterviewFeedbackFormValues,
  UpdateFeedbackValues,
  CandidateInterviewFeedback,
  InterviewerFeedbackRecord,
  FeedbackApiResponse,
  RecruiterFeedbackRecord,
} from "./interviewFeedback.types";

const BASE_URL = "/interviewFeedback";

// Create feedback
export const createFeedback = async (
  payload: InterviewFeedbackFormValues
): Promise<InterviewFeedback> => {
  const response = await axiosInstance.post<
    FeedbackApiResponse<InterviewFeedback>
  >(BASE_URL, payload);

  return response.data.data;
};

// Update draft feedback or recruiter-only evaluation
export const updateFeedback = async ({
  feedbackId,
  payload,
}: {
  feedbackId: string;
  payload: UpdateFeedbackValues;
}): Promise<InterviewFeedback> => {
  const response = await axiosInstance.patch<
    FeedbackApiResponse<InterviewFeedback>
  >(`${BASE_URL}/${feedbackId}`, payload);

  return response.data.data;
};

// Submit feedback
export const submitFeedback = async (
  feedbackId: string
): Promise<InterviewFeedback> => {
  const response = await axiosInstance.patch<
    FeedbackApiResponse<InterviewFeedback>
  >(`${BASE_URL}/${feedbackId}/submit`);

  return response.data.data;
};

// Release feedback to candidate
export const releaseFeedback = async (
  feedbackId: string
): Promise<InterviewFeedback> => {
  const response = await axiosInstance.patch<
    FeedbackApiResponse<InterviewFeedback>
  >(`${BASE_URL}/${feedbackId}/release`);

  return response.data.data;
};

// Get feedback by interview ID
export const getFeedbackByInterview = async (
  interviewId: string
): Promise<InterviewFeedback | CandidateInterviewFeedback | null> => {
  const response = await axiosInstance.get<
    FeedbackApiResponse<InterviewFeedback | CandidateInterviewFeedback | null>
  >(`${BASE_URL}/interview/${interviewId}`);

  return response.data.data;
};

// Get feedback for the logged-in candidate
export const getCandidateFeedback = async (): Promise<
  CandidateInterviewFeedback[]
> => {
  const response = await axiosInstance.get<
    FeedbackApiResponse<CandidateInterviewFeedback[]>
  >(`${BASE_URL}/my-feedback`);

  return response.data.data;
};

// Get feedback submitted by the logged-in interviewer
export const getMyFeedback = async (): Promise<
  InterviewerFeedbackRecord[]
> => {
  const response = await axiosInstance.get<
    FeedbackApiResponse<InterviewerFeedbackRecord[]>
  >(`${BASE_URL}/my-submissions`);

  return response.data.data;
};

// Get feedback for a recruiter's job
export const getRecruiterFeedback = async (
  jobId: string
): Promise<RecruiterFeedbackRecord[]> => {
  const response = await axiosInstance.get<
    FeedbackApiResponse<RecruiterFeedbackRecord[]>
  >(`${BASE_URL}/job/${jobId}`);

  return response.data.data;
};