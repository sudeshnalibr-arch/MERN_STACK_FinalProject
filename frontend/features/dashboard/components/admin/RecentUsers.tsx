
"use client";

import { motion } from "framer-motion";
import {
  Users,
  CalendarDays,
  Mail,
  ArrowUpRight,
} from "lucide-react";

import type { DashboardRecord } from "../../dashboard.types";

interface RecentUsersProps {
  users?: DashboardRecord[];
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

function getRoleStyle(role?: string) {
  switch (role?.toLowerCase()) {
    case "admin":
      return "bg-orange-500/10 text-orange-600";

    case "recruiter":
      return "bg-purple-500/10 text-purple-600";

    case "interviewer":
      return "bg-emerald-500/10 text-emerald-600";

    case "candidate":
      return "bg-blue-500/10 text-blue-600";

    default:
      return "bg-secondary text-secondary-foreground";
  }
}

export default function RecentUsers({
  users = [],
}: RecentUsersProps) {
  const sortedUsers = [...users]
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
            Recent Users
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Latest users registered on TalentAI
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <Users size={21} />
        </div>
      </div>

      {sortedUsers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <Users
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No recent users
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Newly registered users will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedUsers.map((user, index) => (
            <motion.article
              key={user._id}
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
                    {user.name || "Unnamed user"}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {user.email && (
                      <span className="flex items-center gap-1">
                        <Mail size={13} />
                        {user.email}
                      </span>
                    )}

                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {formatDate(user.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getRoleStyle(user.role)}`}
                >
                  {user.role || "Unknown"}
                </span>

                <a
                  href={`/users/${user._id}`}
                  aria-label={`View user ${user.name || user._id}`}
                  className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                >
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {sortedUsers.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <a
            href="/users"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View all users
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </section>
  );
}
