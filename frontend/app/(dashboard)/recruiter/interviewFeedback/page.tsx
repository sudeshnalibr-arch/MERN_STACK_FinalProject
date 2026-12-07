"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  MessageSquareText,
  BriefcaseBusiness,
  CalendarDays,
  UserRound,
  Star,
  Send,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { jobApi } from "@/features/jobs/job.api";
import type { Job } from "@/features/jobs/job.types";

import {
  useRecruiterFeedback,
} from "@/features/interviewFeedback/hooks/useFeedbackQueries";

import {
  useReleaseFeedback,
} from "@/features/interviewFeedback/hooks/useFeedbackMutations";

import type {
  RecruiterFeedbackRecord,
  FeedbackPersonReference,
} from "@/features/interviewFeedback/interviewFeedback.types";

const getPersonName = (
  person?: string | FeedbackPersonReference
) => {
  if (!person) return "Candidate";

  if (typeof person === "string") {
    return "Candidate";
  }

  return person.name || person.email || "Candidate";
};

const getInterviewTitle = (
  feedback: RecruiterFeedbackRecord
) => {
  if (typeof feedback.interviewId === "string") {
    return "Interview";
  }

  return feedback.interviewId.title || "Interview";
};

const getInterviewDate = (
  feedback: RecruiterFeedbackRecord
) => {
  if (typeof feedback.interviewId === "string") {
    return null;
  }

  return feedback.interviewId.scheduledAt || null;
};

const formatDate = (date?: string | null) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getRecommendationLabel = (recommendation?: string) => {
  const labels: Record<string, string> = {
    "strong-hire": "Strong Hire",
    hire: "Hire",
    hold: "On Hold",
    reject: "Reject",
  };

  return recommendation
    ? labels[recommendation] || recommendation
    : "Not provided";
};

const getRecommendationStyle = (recommendation?: string) => {
  switch (recommendation) {
    case "strong-hire":
    case "hire":
      return "bg-emerald-100 text-emerald-700";

    case "hold":
      return "bg-amber-100 text-amber-700";

    case "reject":
      return "bg-red-100 text-red-700";

    default:
      return "bg-muted text-muted-foreground";
  }
};

function ScoreItem({
  label,
  value,
}: {
  label: string;
  value?: number;
}) {
  const score = value ?? 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">
          {score}/10
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(score * 10, 100)}%` }}
          transition={{ duration: 0.7 }}
          className="h-full rounded-full bg-primary"
        />
      </div>
    </div>
  );
}

function FeedbackCard({
  feedback,
  onRelease,
  isReleasing,
}: {
  feedback: RecruiterFeedbackRecord;
  onRelease: (id: string) => void;
  isReleasing: boolean;
}) {
  const interviewDate = getInterviewDate(feedback);

  const candidate =
    typeof feedback.interviewId === "string"
      ? undefined
      : feedback.interviewId.candidateId;

  const isReleased = feedback.candidateVisibility === "released";

  const canRelease =
    feedback.status === "submitted" && !isReleased;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            {getInterviewTitle(feedback)}
          </h3>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <UserRound size={15} />
              {getPersonName(candidate)}
            </span>

            <span className="flex items-center gap-2">
              <CalendarDays size={15} />
              {formatDate(interviewDate)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              feedback.status === "submitted"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {feedback.status === "submitted" ? "Submitted" : "Draft"}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              isReleased
                ? "bg-emerald-100 text-emerald-700"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {isReleased ? "Released to Candidate" : "Private"}
          </span>
        </div>
      </div>

      <div className="my-5 flex items-center gap-3 rounded-xl bg-muted/50 p-4">
        <div className="rounded-lg bg-primary/10 p-3 text-primary">
          <Star size={22} />
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            Overall Interview Score
          </p>
          <p className="text-2xl font-bold text-foreground">
            {feedback.overallScore}/10
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ScoreItem
          label="Technical Skills"
          value={feedback.scores.technicalSkills}
        />

        <ScoreItem
          label="Communication Skills"
          value={feedback.scores.communicationSkills}
        />

        <ScoreItem
          label="Problem Solving"
          value={feedback.scores.problemSolving}
        />

        <ScoreItem
          label="Confidence"
          value={feedback.scores.confidence}
        />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border p-4">
          <h4 className="mb-2 font-semibold text-foreground">
            Strengths
          </h4>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {feedback.strengths || "No strengths added."}
          </p>
        </div>

        <div className="rounded-xl border border-border p-4">
          <h4 className="mb-2 font-semibold text-foreground">
            Weaknesses
          </h4>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {feedback.weaknesses || "No weaknesses added."}
          </p>
        </div>

        <div className="rounded-xl border border-border p-4">
          <h4 className="mb-2 font-semibold text-foreground">
            Improvement Suggestions
          </h4>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {feedback.improvementSuggestions ||
              "No suggestions added."}
          </p>
        </div>
      </div>

      {/* Recruiter-only evaluation */}
      <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <div className="mb-3 flex items-center gap-2">
          <BriefcaseBusiness size={18} className="text-primary" />
          <h4 className="font-semibold text-foreground">
            Internal Recruiter Evaluation
          </h4>
          <span className="ml-auto rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
            Recruiter only
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">
              Hiring Recommendation
            </p>

            <span
              className={`mt-1 inline-block rounded-full px-3 py-1 text-sm font-medium ${getRecommendationStyle(
                feedback.internalEvaluation?.hiringRecommendation
              )}`}
            >
              {getRecommendationLabel(
                feedback.internalEvaluation?.hiringRecommendation
              )}
            </span>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Recruiter Notes
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
              {feedback.internalEvaluation?.recruiterNotes ||
                "No recruiter notes added."}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Internal Comments
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
              {feedback.internalEvaluation?.internalComments ||
                "No internal comments added."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
        <p className="text-xs text-muted-foreground">
          {isReleased
            ? `Released on ${formatDate(feedback.releasedAt)}`
            : "Candidate cannot see this feedback until you release it."}
        </p>

        {canRelease && (
          <button
            type="button"
            disabled={isReleasing}
            onClick={() => onRelease(feedback._id)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isReleasing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}

            Release to Candidate
          </button>
        )}

        {isReleased && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <CheckCircle2 size={17} />
            Feedback released
          </span>
        )}
      </div>
    </motion.article>
  );
}

export default function RecruiterInterviewFeedbackPage() {
  const [selectedJobId, setSelectedJobId] = useState("");

  // Fetch only the logged-in recruiter's jobs.
  const jobsQuery = useQuery({
    queryKey: ["jobs", "my-jobs", "interview-feedback"],
    queryFn: () => jobApi.getMyJobs({ limit: 50 }),
    staleTime: 60 * 1000,
  });

  const jobs: Job[] = jobsQuery.data?.jobs ?? [];

  // Select the first job automatically.
  useEffect(() => {
    if (!selectedJobId && jobs.length > 0) {
      setSelectedJobId(jobs[0]._id);
    }
  }, [jobs, selectedJobId]);

  // Fetch feedback for the selected job.
  const feedbackQuery = useRecruiterFeedback(
    selectedJobId,
    Boolean(selectedJobId)
  );

  const releaseMutation = useReleaseFeedback();

  const feedbackItems: RecruiterFeedbackRecord[] =
    feedbackQuery.data ?? [];

  const submittedCount = feedbackItems.filter(
    (item) => item.status === "submitted"
  ).length;

  const pendingReleaseCount = feedbackItems.filter(
    (item) =>
      item.status === "submitted" &&
      item.candidateVisibility === "private"
  ).length;

  const releasedCount = feedbackItems.filter(
    (item) => item.candidateVisibility === "released"
  ).length;

  const handleRelease = (feedbackId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to release this feedback to the candidate?"
    );

    if (!confirmed) return;

    releaseMutation.mutate(feedbackId);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareText className="text-primary" size={25} />
            <h1 className="text-2xl font-bold text-foreground">
              Interview Feedback
            </h1>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Review interviewer evaluations and release feedback to candidates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            jobsQuery.refetch();
            feedbackQuery.refetch();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </motion.div>

      {/* Job selection */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <label
          htmlFor="feedback-job"
          className="mb-2 block text-sm font-semibold text-foreground"
        >
          Select Job
        </label>

        {jobsQuery.isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 size={16} className="animate-spin" />
            Loading your jobs...
          </div>
        ) : jobsQuery.isError ? (
          <p className="text-sm text-red-600">
            Unable to load your jobs. Please try refreshing.
          </p>
        ) : jobs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            You have not created any jobs yet.
          </p>
        ) : (
          <select
            id="feedback-job"
            value={selectedJobId}
            onChange={(event) => setSelectedJobId(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary sm:max-w-xl"
          >
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.title}
              </option>
            ))}
          </select>
        )}
      </section>

      {/* Summary cards */}
      {selectedJobId && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total Feedback",
              value: feedbackItems.length,
              icon: MessageSquareText,
            },
            {
              label: "Pending Release",
              value: pendingReleaseCount,
              icon: Clock,
            },
            {
              label: "Released",
              value: releasedCount,
              icon: CheckCircle2,
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {item.label}
                  </p>

                  <Icon size={20} className="text-primary" />
                </div>

                <p className="mt-3 text-3xl font-bold text-foreground">
                  {item.value}
                </p>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Feedback list */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Feedback Records
          </h2>

          <p className="text-sm text-muted-foreground">
            {submittedCount} submitted feedback record(s).
          </p>
        </div>

        {!selectedJobId ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <BriefcaseBusiness
              size={32}
              className="mx-auto text-muted-foreground"
            />
            <p className="mt-3 font-medium text-foreground">
              Select a job to view its feedback.
            </p>
          </div>
        ) : feedbackQuery.isLoading ? (
          <div className="flex justify-center rounded-2xl border border-border bg-card p-10">
            <Loader2 className="animate-spin text-primary" size={28} />
          </div>
        ) : feedbackQuery.isError ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <AlertCircle
              size={30}
              className="mx-auto text-red-500"
            />
            <p className="mt-3 font-medium text-foreground">
              Unable to load interview feedback.
            </p>
            <button
              type="button"
              onClick={() => feedbackQuery.refetch()}
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : feedbackItems.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <MessageSquareText
              size={34}
              className="mx-auto text-muted-foreground"
            />
            <h3 className="mt-3 font-semibold text-foreground">
              No feedback available
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Feedback submitted by interviewers for this job will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {feedbackItems.map((feedback) => (
              <FeedbackCard
                key={feedback._id}
                feedback={feedback}
                onRelease={handleRelease}
                isReleasing={releaseMutation.isPending}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
