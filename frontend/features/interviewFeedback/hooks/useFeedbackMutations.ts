
"use client";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createFeedback,
  updateFeedback,
  submitFeedback,
  releaseFeedback,
} from "../interviewFeedback.api";

import { interviewFeedbackKeys } from "../interviewFeedback.key";

import type {
  InterviewFeedbackFormValues,
  UpdateFeedbackValues,
} from "../interviewFeedback.types";

export const useCreateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: InterviewFeedbackFormValues) =>
      createFeedback(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: interviewFeedbackKeys.all,
      });
    },
  });
};

export const useUpdateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      feedbackId,
      payload,
    }: {
      feedbackId: string;
      payload: UpdateFeedbackValues;
    }) => updateFeedback({ feedbackId, payload }),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: interviewFeedbackKeys.all,
      });
    },
  });
};

export const useSubmitFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (feedbackId: string) =>
      submitFeedback(feedbackId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: interviewFeedbackKeys.all,
      });
    },
  });
};

export const useReleaseFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (feedbackId: string) =>
      releaseFeedback(feedbackId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: interviewFeedbackKeys.all,
      });
    },
  });
};
