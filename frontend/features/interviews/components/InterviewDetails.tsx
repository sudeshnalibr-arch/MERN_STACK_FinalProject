"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useInterview } from "../hooks/useInterview";
import { useConfirmInterview } from "../hooks/useConfirmInterview";
import { useCancelInterview } from "../hooks/useCancelInterview";
import { useCompleteInterview } from "../hooks/useCompleteInterview";

import {
  getCandidateOfficialMessage,
  updateOfficialMessage,
} from "../interview.api";

import { interviewKeys } from "../interview.keys";
import { useAuth } from "@/hooks/useAuth";

import type {
  Interview,
  InterviewPerson,
  InterviewJob,
} from "../interview.types";

interface InterviewDetailsProps {
  id: string;
}

function getPerson(value: string | InterviewPerson) {
  return typeof value === "object" ? value : null;
}

function getJob(value: string | InterviewJob) {
  return typeof value === "object" ? value : null;
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  return new Date(value).toLocaleString();
}

export default function InterviewDetails({ id }: InterviewDetailsProps) {
  const queryClient = useQueryClient();
  const { role, user } = useAuth();

  const { data: interview, isLoading, isError } = useInterview(id);

  const confirmMutation = useConfirmInterview();
  const cancelMutation = useCancelInterview();
  const completeMutation = useCompleteInterview();

  const [message, setMessage] = useState("");
  const [messageSuccess, setMessageSuccess] = useState("");

  useEffect(() => {
    if (interview?.officialMessage) {
      setMessage(interview.officialMessage);
    }
  }, [interview?.officialMessage]);

  const isCandidate = role === "candidate";
  const isRecruiter = role === "recruiter";
  const isAdmin = role === "admin";
  const isInterviewer = role === "interviewer";

  const officialMessageQuery = useQuery({
    queryKey: ["interviews", id, "official-message"],
    queryFn: () => getCandidateOfficialMessage(id),
    enabled: Boolean(id) && isCandidate,
  });

  const updateMessageMutation = useMutation({
    mutationFn: (officialMessage: string) =>
      updateOfficialMessage(id, officialMessage),
    onSuccess: (result) => {
      setMessage(result.officialMessage ?? "");
      setMessageSuccess("Official message saved successfully.");
      queryClient.invalidateQueries({
        queryKey: interviewKeys.detail(id),
      });
    },
  });

  if (isLoading) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Loading interview details...
      </p>
    );
  }

  if (isError || !interview) {
    return (
      <p className="py-8 text-center text-red-500">
        Unable to load interview details.
      </p>
    );
  }

  const isInterviewCreator =
    isRecruiter &&
    typeof interview.createdBy === "string" &&
    interview.createdBy === user?._id;

  const candidate = getPerson(interview.candidateId);
  const interviewer = getPerson(interview.interviewerId);
  const job = getJob(interview.jobId);

  const isPending =
    confirmMutation.isPending ||
    cancelMutation.isPending ||
    completeMutation.isPending ||
    updateMessageMutation.isPending;

//
  const interviewEndTime = new Date(
    new Date(interview.scheduledAt).getTime() + interview.duration * 60 * 1000,
  );

  const isMeetingNotOver = new Date() < interviewEndTime;

  const canConfirm =
    isCandidate && interview.status === "scheduled" && isMeetingNotOver;

//
  const canCancel =
    (isRecruiter || isAdmin) &&
    !["completed", "cancelled"].includes(interview.status);

//
  // const canComplete =
  //   (isInterviewer || isRecruiter || isAdmin) &&
  //   !["completed", "cancelled"].includes(interview.status);

  const canComplete =
  role === "interviewer" &&
  interview.status !== "completed" &&
  interview.status !== "cancelled";


  function saveOfficialMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim()) {
      return;
    }

    setMessageSuccess("");

    updateMessageMutation.mutate(message.trim());
  }

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {interview.title}
            </h1>

            <p className="mt-2 text-sm capitalize text-muted-foreground">
              {interview.interviewType} interview
            </p>
          </div>

          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium capitalize text-primary">
            {interview.status.replace("_", " ")}
          </span>

          {isCandidate && interview.status === "confirmed" && (
            <p className="w-full rounded-lg bg-primary/10 p-3 text-sm text-primary">
              You have confirmed your attendance for this interview.
            </p>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Scheduled date</p>
            <p className="mt-1 font-medium text-foreground">
              {formatDate(interview.scheduledAt)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Duration</p>
            <p className="mt-1 font-medium text-foreground">
              {interview.duration} minutes
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Candidate</p>
            <p className="mt-1 font-medium text-foreground">
              {candidate?.name ?? "Candidate details unavailable"}
            </p>
            {candidate?.email && (
              <p className="text-sm text-muted-foreground">{candidate.email}</p>
            )}
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Interviewer</p>
            <p className="mt-1 font-medium text-foreground">
              {interviewer?.name ?? "Interviewer details unavailable"}
            </p>
            {interviewer?.email && (
              <p className="text-sm text-muted-foreground">
                {interviewer.email}
              </p>
            )}
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Job</p>
            <p className="mt-1 font-medium text-foreground">
              {job?.title ?? "Job details unavailable"}
            </p>
            {job?.company && (
              <p className="text-sm text-muted-foreground">{job.company}</p>
            )}
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Completed at</p>
            <p className="mt-1 font-medium text-foreground">
              {formatDate(interview.completedAt)}
            </p>
          </div>
        </div>

        {interview.meetingLink && (
          <div className="mt-5">
            <a
              href={interview.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Open meeting link
            </a>
          </div>
        )}

        {/* Internal notes must never be shown to candidates. */}
        {!isCandidate && interview.notes && (
          <div className="mt-6 rounded-lg border border-border bg-background p-4">
            <h2 className="font-semibold text-foreground">Internal notes</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
              {interview.notes}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {canConfirm && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => confirmMutation.mutate(id)}
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {confirmMutation.isPending
                ? "Confirming..."
                : "Confirm attendance"}
            </button>
          )}

          {canComplete && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => completeMutation.mutate(id)}
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {completeMutation.isPending ? "Updating..." : "Mark as completed"}
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                if (
                  window.confirm(
                    "Are you sure you want to cancel this interview?",
                  )
                ) {
                  cancelMutation.mutate(id);
                }
              }}
              className="rounded-lg border border-red-500 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              {cancelMutation.isPending ? "Cancelling..." : "Cancel interview"}
            </button>
          )}
        </div>

        {(confirmMutation.isError ||
          cancelMutation.isError ||
          completeMutation.isError) && (
          <p className="mt-4 text-sm text-red-500">
            Unable to complete the requested action. Please try again.
          </p>
        )}
      </motion.section>

      {/* Recruiter who created the interview is the only sender. */}
      {isInterviewCreator && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2 className="text-lg font-semibold text-foreground">
            Official message to candidate
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            This message is separate from internal interview notes.
          </p>

          <form onSubmit={saveOfficialMessage} className="mt-4 space-y-3">
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={5}
              maxLength={3000}
              placeholder="Write the official message for the candidate..."
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            {updateMessageMutation.isError && (
              <p className="text-sm text-red-500">
                Unable to save the official message.
              </p>
            )}

            {messageSuccess && (
              <p className="text-sm text-primary">{messageSuccess}</p>
            )}

            <button
              type="submit"
              disabled={updateMessageMutation.isPending || !message.trim()}
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {updateMessageMutation.isPending
                ? "Saving..."
                : "Save official message"}
            </button>
          </form>
        </motion.section>
      )}

      {/* Candidate reads only their own official message. */}
      {isCandidate && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2 className="text-lg font-semibold text-foreground">
            Official message
          </h2>

          {officialMessageQuery.isLoading ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Loading official message...
            </p>
          ) : officialMessageQuery.isError ? (
            <p className="mt-3 text-sm text-red-500">
              Unable to load the official message.
            </p>
          ) : (
            <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
              {officialMessageQuery.data?.officialMessage ||
                "No official message has been sent yet."}
            </p>
          )}
        </motion.section>
      )}

      {/* Admin can view all official messages but cannot edit them. */}
      {isAdmin && interview.officialMessage && (
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">
            Official message sent to candidate
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
            {interview.officialMessage}
          </p>
        </section>
      )}
    </div>
  );
}
