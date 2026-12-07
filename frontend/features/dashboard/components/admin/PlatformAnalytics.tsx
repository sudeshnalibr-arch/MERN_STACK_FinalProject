
"use client";

import { motion } from "framer-motion";
import { ChartNoAxesCombined } from "lucide-react";

import type { ApplicationStatusCount } from "../../dashboard.types";

interface PlatformAnalyticsProps {
  applicationsByStatus?: ApplicationStatusCount[];
}

const statusColors: Record<string, string> = {
  applied: "bg-blue-500",
  pending: "bg-yellow-500",
  shortlisted: "bg-purple-500",
  selected: "bg-emerald-500",
  hired: "bg-teal-500",
  rejected: "bg-red-500",
  interview_scheduled: "bg-indigo-500",
};

function formatStatus(status: string) {
  return status.replace(/_/g, " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

export default function PlatformAnalytics({
  applicationsByStatus = [],
}: PlatformAnalyticsProps) {
  const totalApplications = applicationsByStatus.reduce(
    (total, item) => total + item.count,
    0
  );

  const sortedStatuses = [...applicationsByStatus].sort(
    (a, b) => b.count - a.count
  );

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Platform Analytics
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Application status across all jobs
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <ChartNoAxesCombined size={21} />
        </div>
      </div>

      {sortedStatuses.length === 0 || totalApplications === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <ChartNoAxesCombined
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No application analytics available
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Application statistics will appear when candidates
            start applying for jobs.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 rounded-xl bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              Total platform applications
            </p>

            <p className="mt-1 text-2xl font-bold text-card-foreground">
              {totalApplications}
            </p>
          </div>

          <div className="mb-6 flex h-4 overflow-hidden rounded-full bg-muted">
            {sortedStatuses.map((item) => (
              <div
                key={item._id}
                title={`${formatStatus(item._id)}: ${item.count}`}
                className={
                  statusColors[item._id] || "bg-gray-400"
                }
                style={{
                  width: `${(item.count / totalApplications) * 100}%`,
                }}
              />
            ))}
          </div>

          <div className="space-y-4">
            {sortedStatuses.map((item, index) => {
              const percentage =
                (item.count / totalApplications) * 100;

              const color =
                statusColors[item._id] || "bg-gray-400";

              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.05,
                  }}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium capitalize text-card-foreground">
                      {formatStatus(item._id)}
                    </span>

                    <span className="text-sm text-muted-foreground">
                      {item.count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{ width: `${percentage}%` }}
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
