
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Trophy,
  XCircle,
} from "lucide-react";

import { useMyAssessmentAttempts } from "@/features/assessments/hooks/useMyAssessmentAttempts";

import type {
  Assessment,
  AssessmentAttempt,
} from "@/features/assessments/assessment.types";

export default function MyAssessmentAttemptsPage() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError, error } =
    useMyAssessmentAttempts(page, limit);

  const attempts = data?.data ?? [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading your attempts...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6">
        <h2 className="font-semibold text-destructive">
          Unable to load attempts
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-sm font-medium text-primary">Candidate dashboard</p>
        <h1 className="mt-1 text-2xl font-bold text-foreground">
          My Assessment Attempts
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track your assessment submissions, scores, and evaluation status.
        </p>
      </motion.div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          label="Total attempts"
          value={pagination?.total ?? attempts.length}
          icon={<Trophy className="h-5 w-5 text-primary" />}
        />

        <SummaryCard
          label="Evaluated"
          value={attempts.filter((item) => item.status === "evaluated").length}
          icon={<CheckCircle2 className="h-5 w-5 text-primary" />}
        />

        <SummaryCard
          label="In progress"
          value={attempts.filter((item) => item.status === "in-progress").length}
          icon={<Clock className="h-5 w-5 text-primary" />}
        />
      </div>

      {/* Attempts */}
      {attempts.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <Trophy className="mx-auto h-10 w-10 text-muted-foreground" />

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No attempts yet
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            You have not attempted any assessments yet.
          </p>

          <Link
            href="/candidate/assessments"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
          >
            Explore assessments
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {attempts.map((attempt, index) => (
            <AttemptCard
              key={attempt._id}
              attempt={attempt}
              index={index}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border pt-5">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AttemptCard({
  attempt,
  index,
}: {
  attempt: AssessmentAttempt;
  index: number;
}) {
  const assessment =
    typeof attempt.assessmentId === "object"
      ? (attempt.assessmentId as Assessment)
      : null;

  const title = assessment?.title ?? "Assessment";

  const statusStyles: Record<string, string> = {
    "in-progress": "bg-blue-500/10 text-blue-600",
    submitted: "bg-amber-500/10 text-amber-600",
    evaluated: "bg-primary/10 text-primary",
    abandoned: "bg-muted text-muted-foreground",
  };

  const statusLabel = attempt.status.replace("-", " ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {new Date(attempt.startedAt).toLocaleDateString()}
            </span>

            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {attempt.timeTaken != null
                ? `${Math.floor(attempt.timeTaken / 60)} min`
                : "Time not available"}
            </span>
          </div>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            statusStyles[attempt.status] ??
            "bg-muted text-muted-foreground"
          }`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <ScoreItem
          label="Obtained marks"
          value={`${attempt.obtainedMarks}/${attempt.totalMarks}`}
        />

        <ScoreItem
          label="Percentage"
          value={`${Number(attempt.percentage ?? 0).toFixed(2)}%`}
        />

        <ScoreItem
          label="Result"
          value={
            attempt.status !== "evaluated"
              ? "Pending"
              : attempt.passed
                ? "Passed"
                : "Not passed"
          }
        />

        <ScoreItem
          label="Submitted"
          value={
            attempt.submittedAt
              ? new Date(attempt.submittedAt).toLocaleDateString()
              : "—"
          }
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex items-center gap-2 text-sm">
          {attempt.status === "evaluated" ? (
            attempt.passed ? (
              <CheckCircle2 className="h-4 w-4 text-primary" />
            ) : (
              <XCircle className="h-4 w-4 text-destructive" />
            )
          ) : (
            <Clock className="h-4 w-4 text-muted-foreground" />
          )}

          <span className="text-muted-foreground">
            {attempt.status === "evaluated"
              ? attempt.passed
                ? "You passed this assessment."
                : "You did not reach the passing marks."
              : attempt.status === "submitted"
                ? "Waiting for evaluation."
                : attempt.status === "in-progress"
                  ? "This attempt is still in progress."
                  : "This attempt was abandoned."}
          </span>
        </div>

        {attempt.status !== "in-progress" &&
          attempt.status !== "abandoned" && (
            <Link
              href={`/candidate/assessments/${assessment?._id ?? ""}/result?attemptId=${attempt._id}`}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              View result
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
      </div>
    </motion.div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon}
      </div>

      <p className="mt-3 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function ScoreItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-muted p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold capitalize text-foreground">
        {value}
      </p>
    </div>
  );
}
