"use client";

import { motion } from "framer-motion";
import { BadgeCheck, CalendarDays, Star } from "lucide-react";

import type {
  InterviewFeedback,
  CandidateInterviewFeedback,
} from "../interviewFeedback.types";

type FeedbackCardData = InterviewFeedback | CandidateInterviewFeedback;

interface FeedbackCardProps {
  feedback: FeedbackCardData;
  showInternalEvaluation?: boolean;
}

const scoreLabels = [
  { key: "technicalSkills", label: "Technical Skills" },
  { key: "communicationSkills", label: "Communication" },
  { key: "problemSolving", label: "Problem Solving" },
  { key: "confidence", label: "Confidence" },
] as const;

export default function FeedbackCard({
  feedback,
  showInternalEvaluation = false,
}: FeedbackCardProps) {
  const hasInternalEvaluation = "internalEvaluation" in feedback;

  const internalEvaluation =
    showInternalEvaluation && hasInternalEvaluation
      ? feedback.internalEvaluation
      : undefined;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 rounded-xl border border-border bg-card p-5"
    >
      {/* <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-foreground">
            Interview Feedback
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Evaluation and performance summary
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
          {feedback.status}
        </span>
      </div> */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-foreground">Interview Feedback</h3>

          <p className="mt-1 text-xs text-muted-foreground">
            {feedback.status === "draft"
              ? "Draft saved — awaiting submission"
              : feedback.submittedAt
                ? `Submitted on ${new Date(
                    feedback.submittedAt,
                  ).toLocaleDateString()}`
                : "Submitted — submission date unavailable"}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            feedback.status === "submitted"
              ? "bg-primary/10 text-primary"
              : "bg-amber-500/10 text-amber-600"
          }`}
        >
          {feedback.status}
        </span>
      </div>

      <div className="rounded-lg bg-primary/5 p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Star className="h-4 w-4 text-primary" />
          Overall Score
        </div>

        <p className="mt-1 text-3xl font-bold text-primary">
          {feedback.overallScore.toFixed(1)}
          <span className="text-base font-normal text-muted-foreground">
            /10
          </span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {scoreLabels.map((item) => (
          <div key={item.key} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-semibold text-foreground">
                {feedback.scores[item.key]}/10
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${feedback.scores[item.key] * 10}%`,
                }}
                transition={{ duration: 0.6 }}
                className="h-full rounded-full bg-primary"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-foreground">Strengths</h4>
          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
            {feedback.strengths || "No strengths recorded."}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground">
            Areas for Improvement
          </h4>
          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
            {feedback.weaknesses || "No weaknesses recorded."}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground">
            Improvement Suggestions
          </h4>
          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
            {feedback.improvementSuggestions || "No suggestions recorded."}
          </p>
        </div>
      </div>

      {internalEvaluation && (
        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
          <h4 className="font-semibold text-foreground">
            Internal Recruiter Evaluation
          </h4>

          {internalEvaluation.hiringRecommendation && (
            <p className="text-sm text-foreground">
              <span className="text-muted-foreground">Recommendation: </span>
              <span className="font-semibold capitalize">
                {internalEvaluation.hiringRecommendation.replace("-", " ")}
              </span>
            </p>
          )}

          {internalEvaluation.recruiterNotes && (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {internalEvaluation.recruiterNotes}
            </p>
          )}

          {internalEvaluation.internalComments && (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {internalEvaluation.internalComments}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" />
          Created {new Date(feedback.createdAt).toLocaleDateString()}
        </span>

        {feedback.candidateVisibility === "released" && (
          <span className="inline-flex items-center gap-1 text-primary">
            <BadgeCheck className="h-3.5 w-3.5" />
            Released to candidate
          </span>
        )}
      </div>
    </motion.article>
  );
}
