"use client";

import { useQuery } from "@tanstack/react-query";

import { getFeedbackDetails } from "../interview-feedback.api";
import { feedbackKeys } from "../interview-feedback.keys";
import PerformanceSummary from "./PerformanceSummary";

interface FeedbackDetailsProps {
  feedbackId: string;
}

export default function FeedbackDetails({
  feedbackId,
}: FeedbackDetailsProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: feedbackKeys.detail(feedbackId),
    queryFn: () => getFeedbackDetails(feedbackId),
    enabled: Boolean(feedbackId),
  });

  if (isLoading) return <p>Loading performance report...</p>;

  if (isError || !data) {
    return <p>Unable to load the performance report.</p>;
  }

  return <PerformanceSummary feedback={data} />;
}