
"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getCandidateFeedback,
  getFeedbackByInterview,
  getMyFeedback,
  getRecruiterFeedback,
} from "../interviewFeedback.api";

import { interviewFeedbackKeys } from "../interviewFeedback.key";

export const useCandidateFeedback = (enabled = true) => {
  return useQuery({
    queryKey: interviewFeedbackKeys.candidateFeedback(),
    queryFn: getCandidateFeedback,
    enabled,
  });
};

export const useFeedbackByInterview = (
  interviewId: string,
  enabled = true
) => {
  return useQuery({
    queryKey: interviewFeedbackKeys.byInterview(interviewId),
    queryFn: () => getFeedbackByInterview(interviewId),
    enabled: enabled && Boolean(interviewId),
  });
};

export const useMyFeedback = (enabled = true) => {
  return useQuery({
    queryKey: interviewFeedbackKeys.mySubmissions(),
    queryFn: getMyFeedback,
    enabled,
  });
};

export const useRecruiterFeedback = (
  jobId: string,
  enabled = true
) => {
  return useQuery({
    queryKey: interviewFeedbackKeys.byJob(jobId),
    queryFn: () => getRecruiterFeedback(jobId),
    enabled: enabled && Boolean(jobId),
  });
};
