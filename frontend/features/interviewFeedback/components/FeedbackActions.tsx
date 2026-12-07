
"use client";

import { motion } from "framer-motion";
import { Loader2, Send, Eye } from "lucide-react";
import { toast } from "sonner";

import {
  useSubmitFeedback,
  useReleaseFeedback,
} from "../hooks/useFeedbackMutations";

import type {
  FeedbackStatus,
  CandidateVisibility,
} from "../interviewFeedback.types";

interface FeedbackActionsProps {
  feedbackId: string;
  status: FeedbackStatus;
  candidateVisibility: CandidateVisibility;
  canSubmit?: boolean;
  canRelease?: boolean;
}

export default function FeedbackActions({
  feedbackId,
  status,
  candidateVisibility,
  canSubmit = false,
  canRelease = false,
}: FeedbackActionsProps) {
  const submitMutation = useSubmitFeedback();
  const releaseMutation = useReleaseFeedback();

  const handleSubmit = async () => {
    try {
      await submitMutation.mutateAsync(feedbackId);
      toast.success("Feedback submitted successfully");
    } catch (error) {
      console.error("Submit feedback error:", error);
      toast.error("Unable to submit feedback");
    }
  };

  const handleRelease = async () => {
    try {
      await releaseMutation.mutateAsync(feedbackId);
      toast.success("Feedback released to candidate");
    } catch (error) {
      console.error("Release feedback error:", error);
      toast.error("Unable to release feedback");
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      {canSubmit && status === "draft" && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleSubmit}
          disabled={submitMutation.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {submitMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit Feedback
        </motion.button>
      )}

      {canRelease &&
        status === "submitted" &&
        candidateVisibility === "private" && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleRelease}
            disabled={releaseMutation.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {releaseMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
            Release to Candidate
          </motion.button>
        )}

      {candidateVisibility === "released" && (
        <span className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
          Feedback released
        </span>
      )}
    </div>
  );
}
