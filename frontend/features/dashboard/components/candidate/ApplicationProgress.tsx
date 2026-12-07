
"use client";

import { motion } from "framer-motion";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { BriefcaseBusiness, TrendingUp } from "lucide-react";

export interface ApplicationStatusCount {
  _id: string;
  count: number;
}

interface ApplicationProgressProps {
  applicationsByStatus?: ApplicationStatusCount[];
  totalApplications?: number;
}

const chartColors: Record<string, string> = {
  submitted: "var(--chart-1)",
  pending: "var(--chart-2)",
  reviewed: "var(--chart-3)",
  shortlisted: "var(--chart-4)",
  accepted: "var(--chart-2)",
  rejected: "var(--destructive)",
  interview: "var(--chart-5)",
};

function formatStatus(status: string) {
  return status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ApplicationProgress({
  applicationsByStatus = [],
  totalApplications,
}: ApplicationProgressProps) {
  const total =
    totalApplications ??
    applicationsByStatus.reduce(
      (sum, item) => sum + item.count,
      0
    );

  const chartData = applicationsByStatus.map((item) => ({
    name: formatStatus(item._id),
    value: item.count,
    color:
      chartColors[item._id.toLowerCase()] ||
      "var(--chart-1)",
  }));

  const hasApplications = total > 0;

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Application progress
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track the status of your job applications
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <TrendingUp size={21} />
        </div>
      </div>

      {!hasApplications ? (
        <div className="py-10 text-center">
          <BriefcaseBusiness
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />
          <p className="font-medium text-card-foreground">
            No applications yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Apply for jobs to see your application progress here.
          </p>

          <a
            href="/jobs"
            className="mt-4 inline-flex items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Explore jobs
          </a>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
          <div className="relative h-56 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`${entry.name}-${index}`}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => [
                    `${value} applications`,
                    "Count",
                  ]}
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--card-foreground)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-card-foreground">
                {total}
              </span>
              <span className="text-xs text-muted-foreground">
                Applications
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {chartData.map((item, index) => {
              const percentage =
                total > 0
                  ? Math.round((item.value / total) * 100)
                  : 0;

              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.06,
                  }}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-card-foreground">
                        {item.name}
                      </span>
                    </div>

                    <span className="text-sm font-semibold tabular-nums text-card-foreground">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{
                        duration: 0.6,
                        delay: index * 0.08,
                      }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>

                  <p className="mt-1 text-right text-xs text-muted-foreground">
                    {percentage}%
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
