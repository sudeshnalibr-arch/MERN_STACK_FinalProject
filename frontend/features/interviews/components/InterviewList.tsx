
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import { useInterviews } from "../hooks/useInterviews";
import { useAuth } from "@/hooks/useAuth";

import type {
  InterviewStatus,
  InterviewType,
  Interview,
  InterviewPerson,
  InterviewJob,
} from "../interview.types";

interface InterviewListProps {
  detailsBasePath: string;
}

const statuses: InterviewStatus[] = [
  "scheduled",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
];

const interviewTypes: InterviewType[] = [
  "technical",
  "hr",
  "behavioral",
  "coding",
  "managerial",
  "final",
];

function getPerson(value: string | InterviewPerson) {
  return typeof value === "object" ? value : null;
}

function getJob(value: string | InterviewJob) {
  return typeof value === "object" ? value : null;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function statusClass(status: InterviewStatus) {
  switch (status) {
    case "completed":
      return "bg-primary/10 text-primary";
    case "cancelled":
      return "bg-red-500/10 text-red-500";
    case "confirmed":
      return "bg-blue-500/10 text-blue-500";
    case "in_progress":
      return "bg-amber-500/10 text-amber-600";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function InterviewList({
  detailsBasePath,
}: InterviewListProps) {
  const { role } = useAuth();

  const [status, setStatus] = useState<InterviewStatus | "all">("all");
  const [interviewType, setInterviewType] =
    useState<InterviewType | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Current pagination page
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useInterviews({
    ...(status !== "all" ? { status } : {}),
    ...(interviewType !== "all" ? { interviewType } : {}),
    ...(from ? { from: new Date(from).toISOString() } : {}),
    ...(to
      ? {
          to: new Date(`${to}T23:59:59.999`).toISOString(),
        }
      : {}),
    page,
    limit: 10,
  });

  if (isLoading) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Loading interviews...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="py-8 text-center text-red-500">
        Unable to load interviews.
      </p>
    );
  }

  const interviews = data?.interviews ?? [];
  const totalPages = data?.totalPages ?? 1;

  // Reset pagination whenever a filter changes.
  const handleStatusChange = (value: InterviewStatus | "all") => {
    setStatus(value);
    setPage(1);
  };

  const handleTypeChange = (value: InterviewType | "all") => {
    setInterviewType(value);
    setPage(1);
  };

  const handleFromChange = (value: string) => {
    setFrom(value);
    setPage(1);

    if (to && value && to < value) {
      setTo("");
    }
  };

  const handleToChange = (value: string) => {
    setTo(value);
    setPage(1);
  };

  const clearFilters = () => {
    setStatus("all");
    setInterviewType("all");
    setFrom("");
    setTo("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Filter interviews
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="text-sm font-medium text-foreground">
              Status
            </label>
            <select
              value={status}
              onChange={(event) =>
                handleStatusChange(
                  event.target.value as InterviewStatus | "all"
                )
              }
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="all">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">
              Interview type
            </label>
            <select
              value={interviewType}
              onChange={(event) =>
                handleTypeChange(
                  event.target.value as InterviewType | "all"
                )
              }
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="all">All types</option>
              {interviewTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">
              From
            </label>
            <input
              type="date"
              value={from}
              onChange={(event) => handleFromChange(event.target.value)}
              max={to || undefined}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">
              To
            </label>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => handleToChange(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 text-sm font-medium text-primary hover:underline"
        >
          Clear filters
        </button>
      </motion.section>

      {interviews.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="font-medium text-foreground">
            No interviews found
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try changing or clearing your filters.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {interviews.length} interview
            {interviews.length === 1 ? "" : "s"}
            {role ? ` for ${role}` : ""}
          </p>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {interviews.map((interview: Interview, index: number) => {
              const candidate = getPerson(interview.candidateId);
              const interviewer = getPerson(interview.interviewerId);
              const job = getJob(interview.jobId);

              return (
                <motion.article
                  key={interview._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-foreground">
                      {interview.title}
                    </h3>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(
                        interview.status
                      )}`}
                    >
                      {interview.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="mt-2 text-sm capitalize text-muted-foreground">
                    {interview.interviewType} interview
                  </p>

                  <div className="mt-4 space-y-2 text-sm">
                    {(role === "admin" ||
                      role === "recruiter" ||
                      role === "interviewer") && (
                      <p className="text-foreground">
                        <span className="text-muted-foreground">
                          Candidate:{" "}
                        </span>
                        {candidate?.name ?? "Candidate details unavailable"}
                      </p>
                    )}

                    {(role === "admin" ||
                      role === "recruiter" ||
                      role === "candidate") && (
                      <p className="text-foreground">
                        <span className="text-muted-foreground">
                          Interviewer:{" "}
                        </span>
                        {interviewer?.name ??
                          "Interviewer details unavailable"}
                      </p>
                    )}

                    {job && (
                      <p className="text-foreground">
                        <span className="text-muted-foreground">Job: </span>
                        {job.title}
                      </p>
                    )}

                    <p className="text-foreground">
                      <span className="text-muted-foreground">
                        Scheduled:{" "}
                      </span>
                      {formatDate(interview.scheduledAt)}
                    </p>

                    <p className="text-foreground">
                      <span className="text-muted-foreground">
                        Duration:{" "}
                      </span>
                      {interview.duration} minutes
                    </p>
                  </div>

                  <div className="mt-auto pt-5">
                    <Link
                      href={`${detailsBasePath}/${interview._id}`}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                    >
                      View details
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Pagination controls */}
          <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
            <p className="text-sm text-muted-foreground">
              Page {data?.page ?? page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
