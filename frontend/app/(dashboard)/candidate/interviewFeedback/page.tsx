
"use client";

import { motion } from "framer-motion";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  MessageSquareText,
  TrendingUp,
} from "lucide-react";

import { useCandidateFeedback } from "@/features/interviewFeedback/hooks/useFeedbackQueries";

function ScoreItem({
  label,
  score,
}: {
  label: string;
  score: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-semibold text-foreground">
          {score}/10
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(Math.max(score, 0), 10) * 10}%` }}
          transition={{ duration: 0.7 }}
          className="h-full rounded-full bg-primary"
        />
      </div>
    </div>
  );
}

export default function CandidateInterviewFeedbackPage() {
  const {
    data: feedback = [],
    isLoading,
    isError,
    refetch,
  } = useCandidateFeedback();

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Interview Feedback
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review feedback released by recruiters after your interviews.
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading your interview feedback...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-destructive">
            Unable to load your interview feedback.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && feedback.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-10 text-center"
        >
          <ClipboardCheck
            size={42}
            className="mx-auto text-muted-foreground"
          />

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No feedback available yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Your interview feedback will appear here once the interviewer
            submits it and the recruiter releases it to you.
          </p>
        </motion.div>
      )}

      {/* Released feedback */}
      {!isLoading && !isError && feedback.length > 0 && (
        <>
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Feedback Received
                </p>
                <MessageSquareText size={20} className="text-primary" />
              </div>

              <p className="mt-3 text-3xl font-bold text-foreground">
                {feedback.length}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Average Overall Score
                </p>
                <Award size={20} className="text-primary" />
              </div>

              <p className="mt-3 text-3xl font-bold text-foreground">
                {(
                  feedback.reduce(
                    (total, item) => total + item.overallScore,
                    0
                  ) / feedback.length
                ).toFixed(1)}
                <span className="ml-1 text-base font-medium text-muted-foreground">
                  /10
                </span>
              </p>
            </motion.div>
          </div>

          {/* Feedback cards */}
          <div className="space-y-5">
            {feedback.map((item, index) => (
              <motion.article
                key={item._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                {/* Interview heading */}
                <div className="border-b border-border p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">
                        {item.interviewId?.title || "Interview Feedback"}
                      </h2>

                      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays size={16} />
                        {item.interviewId?.scheduledAt
                          ? new Date(
                              item.interviewId.scheduledAt
                            ).toLocaleString()
                          : "Interview date unavailable"}
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                      <CheckCircle2 size={14} />
                      Released
                    </span>
                  </div>
                </div>

                <div className="space-y-6 p-5">
                  {/* Overall score */}
                  <div className="rounded-xl bg-primary/5 p-5">
                    <div className="flex items-center gap-2 text-primary">
                      <TrendingUp size={20} />
                      <span className="text-sm font-medium">
                        Overall Performance
                      </span>
                    </div>

                    <p className="mt-2 text-4xl font-bold text-foreground">
                      {item.overallScore}
                      <span className="ml-1 text-lg font-medium text-muted-foreground">
                        /10
                      </span>
                    </p>
                  </div>

                  {/* Individual scores */}
                  <section>
                    <h3 className="mb-4 font-semibold text-foreground">
                      Skill Assessment
                    </h3>

                    <div className="space-y-4">
                      <ScoreItem
                        label="Technical Skills"
                        score={item.scores.technicalSkills}
                      />

                      <ScoreItem
                        label="Communication Skills"
                        score={item.scores.communicationSkills}
                      />

                      <ScoreItem
                        label="Problem Solving"
                        score={item.scores.problemSolving}
                      />

                      <ScoreItem
                        label="Confidence"
                        score={item.scores.confidence}
                      />
                    </div>
                  </section>

                  {/* Strengths */}
                  <section className="space-y-2">
                    <h3 className="flex items-center gap-2 font-semibold text-foreground">
                      <CheckCircle2 size={18} className="text-primary" />
                      Your Strengths
                    </h3>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {item.strengths || "No strengths provided."}
                    </p>
                  </section>

                  {/* Weaknesses */}
                  <section className="space-y-2">
                    <h3 className="flex items-center gap-2 font-semibold text-foreground">
                      <MessageSquareText
                        size={18}
                        className="text-muted-foreground"
                      />
                      Areas to Improve
                    </h3>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {item.weaknesses || "No improvement areas provided."}
                    </p>
                  </section>

                  {/* Improvement suggestions */}
                  <section className="space-y-2">
                    <h3 className="flex items-center gap-2 font-semibold text-foreground">
                      <Lightbulb size={18} className="text-primary" />
                      Improvement Suggestions
                    </h3>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {item.improvementSuggestions ||
                        "No suggestions provided."}
                    </p>
                  </section>

                  {/* Release date */}
                  <div className="border-t border-border pt-4">
                    <p className="text-xs text-muted-foreground">
                      Released on:{" "}
                      {item.releasedAt
                        ? new Date(item.releasedAt).toLocaleDateString()
                        : "Date unavailable"}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
