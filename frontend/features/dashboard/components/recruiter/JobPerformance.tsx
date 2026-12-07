
"use client";

import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  TrendingUp,
} from "lucide-react";

import type { ApplicationPerJob } from "../../dashboard.types";

interface JobPerformanceProps {
  jobs?: ApplicationPerJob[];
}

export default function JobPerformance({
  jobs = [],
}: JobPerformanceProps) {
  const sortedJobs = [...jobs].sort(
    (a, b) => b.applicationCount - a.applicationCount
  );

  const maxApplications = Math.max(
    ...sortedJobs.map((job) => job.applicationCount),
    1
  );

  const totalApplications = sortedJobs.reduce(
    (total, job) => total + job.applicationCount,
    0
  );

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Job Performance
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Applications received for each job
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <TrendingUp size={21} />
        </div>
      </div>

      {sortedJobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <BriefcaseBusiness
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No job performance data
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Application statistics will appear after candidates
            apply to your jobs.
          </p>

          <a
            href="/recruiter/jobs"
            className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
          >
            Manage your jobs
          </a>
        </div>
      ) : (
        <>
          <div className="mb-5 rounded-xl bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              Total applications across displayed jobs
            </p>

            <p className="mt-1 text-2xl font-bold text-card-foreground">
              {totalApplications}
            </p>
          </div>

          <div className="space-y-5">
            {sortedJobs.map((job, index) => {
              const percentage =
                (job.applicationCount / maxApplications) * 100;

              return (
                <motion.div
                  key={job._id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.06,
                  }}
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-card-foreground">
                        {job.title || "Untitled job"}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Job applications
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-semibold text-card-foreground">
                      {job.applicationCount}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{
                        duration: 0.7,
                        delay: index * 0.06,
                      }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
