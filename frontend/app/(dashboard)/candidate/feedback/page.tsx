
"use client";

import { motion } from "framer-motion";
import {
  MessageSquareText,
  Star,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCandidateFeedback } from "@/features/interview-feedback/hooks/useCandidateFeedback";

import PerformanceSummary from "@/features/interview-feedback/components/PerformanceSummary";
import FeedbackCard from "@/features/interview-feedback/components/FeedbackCard";

export default function CandidateFeedbackPage() {
  const { user } = useAuth();

  // Get the logged-in candidate's ID
  const candidateId = user?._id ?? "";

  // Fetch candidate feedback
  const {
    data,
    isLoading,
    isError,
    error,
  } = useCandidateFeedback(candidateId);

  // Extract feedback array
  const feedbackList = data?.feedback ?? [];

  // Use the latest feedback for the performance summary
  const latestFeedback = feedbackList[0];

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading your interview feedback...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 p-6 text-sm text-red-600">
        {error instanceof Error
          ? error.message
          : "Unable to load interview feedback."}
      </div>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-8 p-6"
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3"
      >
        <div className="rounded-xl bg-[#CEFBD4] p-3 text-black">
          <MessageSquareText size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold">
            Interview Feedback
          </h1>

          <p className="text-sm text-muted-foreground">
            Review your interview performance and identify areas to improve.
          </p>
        </div>
      </motion.div>

      {feedbackList.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <MessageSquareText
            size={35}
            className="mx-auto text-muted-foreground"
          />

          <h2 className="mt-4 text-lg font-semibold">
            No feedback available yet
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Your interview feedback will appear here after your interviewer
            submits it.
          </p>
        </div>
      ) : (
        <>
          {/* Latest Performance Summary */}
          {latestFeedback && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <PerformanceSummary feedback={latestFeedback} />
            </motion.section>
          )}

          {/* Recent Interview Feedback */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-5"
          >
            <div>
              <h2 className="text-xl font-bold">
                Recent Interview Feedback
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Feedback received from your completed interviews.
              </p>
            </div>

            <div className="grid gap-4">
              {feedbackList.map((feedback, index) => (
                <motion.div
                  key={feedback._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.1,
                  }}
                >
                  <FeedbackCard feedback={feedback} />
                </motion.div>
              ))}
            </div>
          </motion.section>
        </>
      )}

      {/* Improvement Suggestion */}
      <motion.section
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="rounded-2xl bg-[#DDF7EE] p-6 dark:bg-emerald-950"
      >
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white p-3 text-black dark:bg-slate-800 dark:text-white">
            <Star size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Keep Improving!
            </h2>

            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              Review your feedback regularly, practise your weak areas,
              and attend mock interviews to improve your confidence and
              technical skills.
            </p>
          </div>
        </div>
      </motion.section>
    </motion.main>
  );
}
