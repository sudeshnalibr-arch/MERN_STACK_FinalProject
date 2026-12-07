
"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  CalendarDays,
  UserRound,
  Star,
  ArrowUpRight,
} from "lucide-react";

import type {
  DashboardRecord,
  DashboardReferenceValue,
} from "../../dashboard.types";

interface InterviewFeedbackRecord extends DashboardRecord {
  interviewId?: DashboardReferenceValue;
  overallScore?: number;
  recommendation?: string;
  comments?: string;
}

interface CompletedInterviewsProps {
  interviews?: InterviewFeedbackRecord[];
}

function getReferenceName(
  reference?: DashboardReferenceValue
): string {
  if (!reference) return "Not available";

  if (typeof reference === "string") {
    return "Not available";
  }

  return (
    reference.name ||
    reference.title ||
    reference.email ||
    "Not available"
  );
}

function formatDate(date?: string): string {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getRecommendationStyle(recommendation?: string) {
  switch (recommendation?.toLowerCase()) {
    case "strong-hire":
      return "bg-emerald-500/10 text-emerald-600";

    case "hire":
      return "bg-green-500/10 text-green-600";

    case "hold":
      return "bg-yellow-500/10 text-yellow-600";

    case "reject":
      return "bg-red-500/10 text-red-600";

    default:
      return "bg-secondary text-secondary-foreground";
  }
}

export default function CompletedInterviews({
  interviews = [],
}: CompletedInterviewsProps) {
  const sortedInterviews = [...interviews]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 8);

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Completed Interviews
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Interviews with submitted evaluations
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <CheckCircle2 size={21} />
        </div>
      </div>

      {sortedInterviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <CheckCircle2
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No completed evaluations yet
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Your submitted interview feedback will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedInterviews.map((interview, index) => (
            <motion.article
              key={interview._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: index * 0.05,
              }}
              className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-card-foreground">
                    {getReferenceName(interview.interviewId) !==
                    "Not available"
                      ? getReferenceName(interview.interviewId)
                      : interview.title || "Completed interview"}
                  </h3>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                    <CheckCircle2 size={13} />
                    Evaluated
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <UserRound size={15} />
                    {getReferenceName(interview.candidateId)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={15} />
                    {formatDate(interview.createdAt)}
                  </span>
                </div>

                {interview.recommendation && (
                  <span
                    className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${getRecommendationStyle(interview.recommendation)}`}
                  >
                    Recommendation:{" "}
                    {interview.recommendation.replace(/-/g, " ")}
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                {typeof interview.overallScore === "number" && (
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
                    <Star
                      size={17}
                      className="fill-yellow-500 text-yellow-500"
                    />
                    {interview.overallScore}/10
                  </div>
                )}

                <a
                  href="/interviewer/feedback"
                  aria-label="View submitted feedback"
                  className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                >
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {sortedInterviews.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <a
            href="/interviewer/feedback"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View submitted feedback
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </section>
  );
}
