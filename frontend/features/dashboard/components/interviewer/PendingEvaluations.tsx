
"use client";

import { motion } from "framer-motion";
import {
  ClipboardCheck,
  CalendarDays,
  UserRound,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";

import type {
  DashboardRecord,
  DashboardReferenceValue,
} from "../../dashboard.types";

interface PendingEvaluationsProps {
  evaluations?: DashboardRecord[];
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

export default function PendingEvaluations({
  evaluations = [],
}: PendingEvaluationsProps) {
  const sortedEvaluations = [...evaluations].sort(
    (a, b) =>
      new Date(b.completedAt || b.scheduledAt || b.createdAt || 0).getTime() -
      new Date(a.completedAt || a.scheduledAt || a.createdAt || 0).getTime()
  );

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Pending Evaluations
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Interviews awaiting your feedback
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <ClipboardCheck size={21} />
        </div>
      </div>

      {sortedEvaluations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <ClipboardCheck
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            All evaluations are up to date
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Interviews requiring your feedback will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedEvaluations.map((evaluation, index) => (
            <motion.article
              key={evaluation._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: index * 0.06,
              }}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-card-foreground">
                      {evaluation.title || "Candidate interview"}
                    </h3>

                    <span className="rounded-full bg-yellow-500/10 px-2.5 py-1 text-xs font-medium text-yellow-600">
                      Feedback pending
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <UserRound size={15} />
                      Candidate:{" "}
                      {getReferenceName(evaluation.candidateId)}
                    </p>

                    <p className="flex items-center gap-2">
                      <BriefcaseBusiness size={15} />
                      Job: {getReferenceName(evaluation.jobId)}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      Interview date:{" "}
                      {formatDate(
                        evaluation.scheduledAt ||
                        evaluation.createdAt
                      )}
                    </p>
                  </div>
                </div>

                <a
                  href="/interviewer/feedback"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  Submit feedback
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {sortedEvaluations.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <a
            href="/interviewer/feedback"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View all evaluations
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </section>
  );
}
