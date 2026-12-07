
"use client";

import { motion } from "framer-motion";
import {
  Users,
  CalendarDays,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";

import type {
  DashboardRecord,
  DashboardReferenceValue,
} from "../../dashboard.types";

interface RecentApplicantsProps {
  applicants?: DashboardRecord[];
}

function getReferenceName(
  reference?: DashboardReferenceValue
): string {
  if (!reference) return "Not available";

  if (typeof reference === "string") {
    return "Candidate";
  }

  return (
    reference.name ||
    reference.title ||
    reference.email ||
    "Not available"
  );
}

function formatDate(date?: string) {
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

function getStatusStyle(status?: string) {
  switch (status?.toLowerCase()) {
    case "selected":
    case "hired":
      return "bg-emerald-500/10 text-emerald-600";

    case "shortlisted":
      return "bg-purple-500/10 text-purple-600";

    case "rejected":
      return "bg-red-500/10 text-red-600";

    case "interview_scheduled":
      return "bg-indigo-500/10 text-indigo-600";

    case "pending":
      return "bg-yellow-500/10 text-yellow-600";

    default:
      return "bg-secondary text-secondary-foreground";
  }
}

export default function RecentApplicants({
  applicants = [],
}: RecentApplicantsProps) {
  const sortedApplicants = [...applicants]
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
            Recent Applicants
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Candidates who recently applied for your jobs
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <Users size={21} />
        </div>
      </div>

      {sortedApplicants.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <Users
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No applicants yet
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            New applications will appear here when candidates
            apply for your job postings.
          </p>

          <a
            href="/recruiter/jobs"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View job postings
            <ArrowUpRight size={15} />
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedApplicants.map((applicant, index) => (
            <motion.article
              key={applicant._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: index * 0.05,
              }}
              className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Users size={19} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-card-foreground">
                    {getReferenceName(applicant.candidateId)}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BriefcaseBusiness size={13} />
                      {getReferenceName(applicant.jobId)}
                    </span>

                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {formatDate(applicant.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(applicant.status)}`}
                >
                  {(applicant.status || "applied").replace(
                    /_/g,
                    " "
                  )}
                </span>

                <a
                  href={`/recruiter/candidates/${applicant._id}`}
                  aria-label={`View application ${applicant._id}`}
                  className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                >
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {sortedApplicants.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <a
            href="/recruiter/candidates"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View all applicants
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </section>
  );
}
