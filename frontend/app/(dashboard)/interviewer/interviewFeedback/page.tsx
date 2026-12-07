"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  Plus,
  RefreshCw,
  CalendarDays,
  UserRound,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import { getInterviews } from "@/features/interviews/interview.api";
import type {
  Interview,
  InterviewPerson,
  InterviewJob,
} from "@/features/interviews/interview.types";

import { useMyFeedback } from "@/features/interviewFeedback/hooks/useFeedbackQueries";
import { useSubmitFeedback } from "@/features/interviewFeedback/hooks/useFeedbackMutations";

import FeedbackForm from "@/features/interviewFeedback/components/FeedbackForm";

// Safely get populated interview references
const getPersonName = (
  person: string | InterviewPerson,
): string => {
  return typeof person === "string" ? "Candidate" : person.name;
};

const getJobTitle = (
  job: string | InterviewJob,
): string => {
  return typeof job === "string" ? "Job" : job.title;
};

const formatDate = (date?: string) => {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not available";
  }

  return parsedDate.toLocaleString();
};

export default function InterviewerFeedbackPage() {
  const [showForm, setShowForm] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const submitMutation = useSubmitFeedback();

  // Fetch completed interviews assigned to the logged-in interviewer
  const {
    data: interviewResponse,
    isLoading: interviewsLoading,
    isError: interviewsError,
    refetch: refetchInterviews,
  } = useQuery({
    queryKey: ["interviews", "completed-for-feedback"],
    queryFn: () =>
      getInterviews({
        status: "completed",
        limit: 50,
      }),
  });

  // Fetch feedback created by this interviewer
  const {
    data: feedback = [],
    isLoading: feedbackLoading,
    isError: feedbackError,
    refetch: refetchFeedback,
  } = useMyFeedback();

  const completedInterviews: Interview[] =
    interviewResponse?.interviews ?? [];

  // Separate submitted feedback and drafts
  const submittedFeedback = useMemo(
    () => feedback.filter((item) => item.status === "submitted"),
    [feedback],
  );

  const draftFeedback = useMemo(
    () => feedback.filter((item) => item.status === "draft"),
    [feedback],
  );

  // Find interviews that already have a feedback record
  const existingFeedbackInterviewIds = useMemo(
    () =>
      feedback.map((item) =>
        typeof item.interviewId === "string"
          ? item.interviewId
          : item.interviewId._id,
      ),
    [feedback],
  );

  // Only interviews without an existing feedback record can be used
  // to create a new feedback record.
  const availableInterviews = useMemo(
    () =>
      completedInterviews
        .filter(
          (interview) =>
            !existingFeedbackInterviewIds.includes(interview._id),
        )
        .map((interview) => ({
          _id: interview._id,
          title: interview.title,
          scheduledAt: interview.scheduledAt,
          candidateName: getPersonName(interview.candidateId),
          jobTitle: getJobTitle(interview.jobId),
        })),
    [completedInterviews, existingFeedbackInterviewIds],
  );

  const handleRefresh = async () => {
    await Promise.all([
      refetchInterviews(),
      refetchFeedback(),
    ]);
  };

  const handleSubmitFeedback = (feedbackId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to submit this feedback? You may not be able to edit it afterward.",
    );

    if (!confirmed) return;

    setSubmitSuccess(false);

    submitMutation.mutate(feedbackId, {
      onSuccess: async () => {
        setSubmitSuccess(true);

        // Refresh feedback after successful submission
        await refetchFeedback();
      },
    });
  };

  const isLoading = interviewsLoading || feedbackLoading;

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Interview Feedback
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Evaluate completed interviews, save feedback drafts,
            and submit your final evaluations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowForm((previous) => !previous)}
            disabled={availableInterviews.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} />
            Add Feedback
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <RefreshCw
            className="mx-auto animate-spin text-primary"
            size={28}
          />

          <p className="mt-3 text-sm text-muted-foreground">
            Loading interview feedback...
          </p>
        </div>
      )}

      {/* Loading error */}
      {!isLoading && (interviewsError || feedbackError) && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-card p-5">
          <AlertCircle
            size={20}
            className="mt-0.5 text-destructive"
          />

          <div>
            <p className="font-medium text-foreground">
              Unable to load interview feedback
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              Please refresh the page or try again.
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-3 text-sm font-semibold text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {!isLoading && !interviewsError && !feedbackError && (
        <>

          {/* Submission success */}
          {submitSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4"
            >
              <CheckCircle2
                size={20}
                className="text-primary"
              />

              <p className="text-sm font-medium text-foreground">
                Feedback submitted successfully. The recruiter can now
                review it.
              </p>
            </motion.div>
          )}

          {/* Submission error */}
          {submitMutation.isError && (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-card p-4">
              <AlertCircle
                size={20}
                className="mt-0.5 text-destructive"
              />

              <div>
                <p className="text-sm font-semibold text-destructive">
                  Feedback submission failed
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {submitMutation.error instanceof Error
                    ? submitMutation.error.message
                    : "Unable to submit feedback. Please try again."}
                </p>
              </div>
            </div>
          )}

          {/* Overview cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Completed Interviews
                </p>

                <CalendarDays
                  className="text-primary"
                  size={20}
                />
              </div>

              <p className="mt-3 text-3xl font-bold text-foreground">
                {completedInterviews.length}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Total Feedback
                </p>

                <ClipboardCheck
                  className="text-primary"
                  size={20}
                />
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
                  Submitted Feedback
                </p>

                <CheckCircle2
                  className="text-primary"
                  size={20}
                />
              </div>

              <p className="mt-3 text-3xl font-bold text-foreground">
                {submittedFeedback.length}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Draft Feedback
                </p>

                <Clock3
                  className="text-primary"
                  size={20}
                />
              </div>

              <p className="mt-3 text-3xl font-bold text-foreground">
                {draftFeedback.length}
              </p>
            </motion.div>

          </div>

          {/* Feedback form */}
          {showForm && (
            <motion.section
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-foreground">
                  Create Interview Feedback
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Select a completed interview and evaluate the candidate.
                  You can save your evaluation as a draft before submitting.
                </p>
              </div>

              <FeedbackForm
                completedInterviews={availableInterviews}
                existingFeedbackInterviewIds={existingFeedbackInterviewIds}
                onSuccess={() => {
                  setShowForm(false);
                  void handleRefresh();
                }}
              />

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="mt-4 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </motion.section>
          )}

          {/* Interviews awaiting feedback */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Interviews Awaiting Feedback
              </h2>

              <p className="text-sm text-muted-foreground">
                Completed interviews for which you have not created
                a feedback record.
              </p>
            </div>

            {availableInterviews.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-8 text-center">
                <ClipboardCheck
                  size={32}
                  className="mx-auto text-muted-foreground"
                />

                <p className="mt-3 font-medium text-foreground">
                  No pending interviews
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  There are no completed interviews awaiting a new
                  feedback record.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {availableInterviews.map((interview, index) => (
                  <motion.div
                    key={interview._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="rounded-xl border border-border bg-card p-5"
                  >
                    <h3 className="font-semibold text-foreground">
                      {interview.title}
                    </h3>

                    <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <UserRound size={16} />
                        {interview.candidateName}
                      </p>

                      <p className="flex items-center gap-2">
                        <BriefcaseBusiness size={16} />
                        {interview.jobTitle}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {formatDate(interview.scheduledAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowForm(true)}
                      className="mt-4 w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                      Write Feedback
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Feedback history */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                My Feedback History
              </h2>

              <p className="text-sm text-muted-foreground">
                View your saved drafts and submitted feedback records.
              </p>
            </div>

            {feedback.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-6 text-center">
                <ClipboardCheck
                  size={30}
                  className="mx-auto text-muted-foreground"
                />

                <p className="mt-3 font-medium text-foreground">
                  No feedback records yet
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Create feedback for one of your completed interviews.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {feedback.map((item) => {
                  const isDraft = item.status === "draft";
                  const isSubmitted = item.status === "submitted";

                  return (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl border border-border bg-card p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-foreground">
                            Interview Feedback
                          </h3>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {isSubmitted
                              ? `Submitted on ${formatDate(item.submittedAt)}`
                              : "Saved as draft — submission pending"}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            isSubmitted
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-muted-foreground">
                        Overall Score:{" "}
                        <span className="font-semibold text-foreground">
                          {item.overallScore ?? "Not evaluated"}/10
                        </span>
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Candidate visibility:{" "}
                        <span className="font-medium text-foreground">
                          {item.candidateVisibility ?? "private"}
                        </span>
                      </p>

                      {/* Only drafts can be submitted */}
                      {isDraft && (
                        <button
                          type="button"
                          disabled={submitMutation.isPending}
                          onClick={() =>
                            handleSubmitFeedback(item._id)
                          }
                          className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {submitMutation.isPending ? (
                            <>
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={16} />
                              Submit Feedback
                            </>
                          )}
                        </button>
                      )}

                      {isSubmitted && (
                        <p className="mt-4 flex items-center gap-2 text-sm font-medium text-primary">
                          <CheckCircle2 size={16} />
                          Successfully submitted
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

        </>
      )}
    </div>
  );
}

