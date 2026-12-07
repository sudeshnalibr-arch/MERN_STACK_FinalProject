
"use client";

import { motion } from "framer-motion";
import { FileText } from "lucide-react";

import FeedbackCard from "./FeedbackCard";

import type {
  InterviewFeedback,
  CandidateInterviewFeedback,
} from "../interviewFeedback.types";

interface FeedbackListProps {
  feedback: (
    | InterviewFeedback
    | CandidateInterviewFeedback
  )[];
  showInternalEvaluation?: boolean;
}

export default function FeedbackList({
  feedback,
  showInternalEvaluation = false,
}: FeedbackListProps) {
  if (!feedback.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-5 py-12 text-center">
        <FileText className="mb-3 h-10 w-10 text-muted-foreground" />

        <h3 className="font-semibold text-foreground">
          No feedback available
        </h3>

        <p className="mt-1 text-sm text-muted-foreground">
          Feedback will appear here once it has been created.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {feedback.map((item, index) => (
        <motion.div
          key={item._id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <FeedbackCard
            feedback={item}
            showInternalEvaluation={showInternalEvaluation}
          />
        </motion.div>
      ))}
    </div>
  );
}
