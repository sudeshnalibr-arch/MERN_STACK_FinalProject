
"use client";

import { motion } from "framer-motion";
import {
  GitBranch,
  Users,
} from "lucide-react";

import type { ApplicationStatusCount } from "../../dashboard.types";

interface HiringPipelineProps {
  applicationsByStatus?: ApplicationStatusCount[];
}

const statusConfig: Record<
  string,
  { label: string; color: string }
> = {
  applied: {
    label: "Applied",
    color: "bg-blue-500",
  },
  pending: {
    label: "Pending",
    color: "bg-yellow-500",
  },
  shortlisted: {
    label: "Shortlisted",
    color: "bg-purple-500",
  },
  selected: {
    label: "Selected",
    color: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-500",
  },
  interview_scheduled: {
    label: "Interview Scheduled",
    color: "bg-indigo-500",
  },
  hired: {
    label: "Hired",
    color: "bg-teal-500",
  },
};

function formatStatus(status: string) {
  return (
    statusConfig[status]?.label ||
    status.replace(/_/g, " ").replace(/\b\w/g, (char) =>
      char.toUpperCase()
    )
  );
}

export default function HiringPipeline({
  applicationsByStatus = [],
}: HiringPipelineProps) {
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
            Hiring Pipeline
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Track candidates through recruitment stages
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <GitBranch size={21} />
        </div>
      </div>

      {sortedStatuses.length === 0 || totalApplications === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <Users
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No applications in your pipeline
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Your candidate status breakdown will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 text-center">
            <p className="text-3xl font-bold text-card-foreground">
              {totalApplications}
            </p>

            <p className="text-sm text-muted-foreground">
              Total applications
            </p>
          </div>

          {/* Overall status distribution */}
          <div className="mb-6 flex h-4 overflow-hidden rounded-full bg-muted">
            {sortedStatuses.map((item) => {
              const color =
                statusConfig[item._id]?.color || "bg-gray-400";

              const percentage =
                (item.count / totalApplications) * 100;

              return (
                <div
                  key={item._id}
                  title={`${formatStatus(item._id)}: ${item.count}`}
                  className={`${color} h-full transition-all`}
                  style={{ width: `${percentage}%` }}
                />
              );
            })}
          </div>

          {/* Status details */}
          <div className="space-y-4">
            {sortedStatuses.map((item, index) => {
              const percentage =
                (item.count / totalApplications) * 100;

              const color =
                statusConfig[item._id]?.color || "bg-gray-400";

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
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${color}`}
                      />

                      <span className="text-sm font-medium text-card-foreground">
                        {formatStatus(item._id)}
                      </span>
                    </div>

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
