"use client";

import { useInterviewFeedback } from "../hooks/useInterviewFeedback";
import FeedbackCard from "./FeedbackCard";

interface FeedbackListProps {
  interviewId: string;
}

export default function FeedbackList({
  interviewId,
}: FeedbackListProps) {
  const { data, isLoading, isError } =
    useInterviewFeedback(interviewId);

  if (isLoading) return <p>Loading feedback...</p>;

  if (isError) return <p>Unable to load feedback.</p>;

  if (!data?.feedback.length) {
    return <p>No feedback has been submitted yet.</p>;
  }

  return (
    <div className="space-y-4">
      {data.feedback.map((item) => (
        <FeedbackCard key={item._id} feedback={item} />
      ))}
    </div>
  );
}