
"use client";

import { motion } from "framer-motion";
import {
  Activity,
  UserPlus,
  BriefcaseBusiness,
  CalendarDays,
  Bell,
  CircleDot,
} from "lucide-react";

import type { DashboardActivity } from "../../dashboard.types";

interface SystemActivityProps {
  activities?: DashboardActivity[];
}

function getActivityIcon(type: string) {
  switch (type.toLowerCase()) {
    case "user":
    case "registration":
      return UserPlus;

    case "job":
      return BriefcaseBusiness;

    case "interview":
      return CalendarDays;

    case "notification":
      return Bell;

    default:
      return CircleDot;
  }
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SystemActivity({
  activities = [],
}: SystemActivityProps) {
  const sortedActivities = [...activities]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 10);

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            System Activity
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Recent events across the platform
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <Activity size={21} />
        </div>
      </div>

      {sortedActivities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <Activity
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No recent system activity
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Platform events will appear here as users interact
            with TalentAI.
          </p>
        </div>
      ) : (
        <div className="relative space-y-5">
          {sortedActivities.map((activity, index) => {
            const Icon = getActivityIcon(activity.type);

            return (
              <motion.div
                key={`${activity._id}-${activity.type}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.05,
                }}
                className="flex gap-3"
              >
                <div className="relative flex flex-col items-center">
                  <div className="z-10 rounded-full bg-secondary p-2.5 text-primary">
                    <Icon size={17} />
                  </div>

                  {index !== sortedActivities.length - 1 && (
                    <div className="absolute top-10 h-full w-px bg-border" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pb-2">
                  <h3 className="font-semibold text-card-foreground">
                    {activity.title}
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {activity.description}
                  </p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDate(activity.createdAt)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
