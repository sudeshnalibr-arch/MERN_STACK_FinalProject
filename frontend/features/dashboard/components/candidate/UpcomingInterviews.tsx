
"use client";

import { motion } from "framer-motion";
import {
  CalendarDays,
  Clock3,
  Video,
  BriefcaseBusiness,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

export interface CandidateInterview {
  _id: string;
  title: string;
  interviewType?: string;
  scheduledAt: string;
  duration: number;
  status: string;
  meetingLink?: string;
  interviewerId?: {
    _id?: string;
    name?: string;
    email?: string;
  } | string | null;
  jobId?: {
    _id?: string;
    title?: string;
    company?: string;
  } | string | null;
}

interface UpcomingInterviewsProps {
  interviews?: CandidateInterview[];
}

type InterviewReference = {
  _id?: string;
  name?: string;
  title?: string;
  email?: string;
  company?: string;
};

function getReferenceName(
  value: InterviewReference | string | null | undefined,
  fallback: string
): string {
  if (!value || typeof value === "string") {
    return fallback;
  }

  return value.name || value.title || value.email || fallback;
}
function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function UpcomingInterviews({
  interviews = [],
}: UpcomingInterviewsProps) {
  const sortedInterviews = [...interviews]
    .filter(
      (interview) =>
        new Date(interview.scheduledAt).getTime() >= Date.now() &&
        ["scheduled", "confirmed"].includes(interview.status)
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() -
        new Date(b.scheduledAt).getTime()
    );

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Upcoming interviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Stay prepared for your next interview
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <CalendarDays size={21} />
        </div>
      </div>

      {sortedInterviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <CalendarDays
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />
          <p className="font-medium text-card-foreground">
            No upcoming interviews
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your scheduled interviews will appear here.
          </p>
          <a
            href="/candidate/applications"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View applications
            <ArrowUpRight size={15} />
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedInterviews.map((interview, index) => (
            <motion.article
              key={interview._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.06 }}
              className="rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-card-foreground">
                      {interview.title}
                    </h3>

                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium capitalize text-secondary-foreground">
                      {interview.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <BriefcaseBusiness size={15} />
                      {getReferenceName(interview.jobId, "Job interview")}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <UserRound size={15} />
                      {getReferenceName(
                        interview.interviewerId,
                        "Interviewer"
                      )}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={15} />
                      {formatDate(interview.scheduledAt)}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Clock3 size={15} />
                      {formatTime(interview.scheduledAt)}
                    </span>

                    <span>{interview.duration} minutes</span>
                  </div>

                  {interview.interviewType && (
                    <p className="mt-2 text-xs capitalize text-muted-foreground">
                      Type: {interview.interviewType}
                    </p>
                  )}
                </div>

                {interview.meetingLink && (
                  <a
                    href={interview.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <Video size={16} />
                    Join meeting
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
