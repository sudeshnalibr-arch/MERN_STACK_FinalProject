
"use client";

import { motion } from "framer-motion";
import { Users, UserRound } from "lucide-react";

import type { RoleCount } from "../../dashboard.types";

interface UserDistributionProps {
  usersByRole?: RoleCount[];
}

const roleConfig: Record<
  string,
  { label: string; color: string }
> = {
  candidate: {
    label: "Candidates",
    color: "bg-blue-500",
  },
  recruiter: {
    label: "Recruiters",
    color: "bg-purple-500",
  },
  interviewer: {
    label: "Interviewers",
    color: "bg-emerald-500",
  },
  admin: {
    label: "Administrators",
    color: "bg-orange-500",
  },
};

function formatRole(role: string) {
  return (
    roleConfig[role]?.label ||
    role.charAt(0).toUpperCase() + role.slice(1)
  );
}

export default function UserDistribution({
  usersByRole = [],
}: UserDistributionProps) {
  const totalUsers = usersByRole.reduce(
    (total, item) => total + item.count,
    0
  );

  const sortedRoles = [...usersByRole].sort(
    (a, b) => b.count - a.count
  );

  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            User Distribution
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Registered users by role
          </p>
        </div>

        <div className="rounded-xl bg-secondary p-2.5 text-primary">
          <Users size={21} />
        </div>
      </div>

      {sortedRoles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <UserRound
            size={30}
            className="mx-auto mb-3 text-muted-foreground"
          />

          <p className="font-medium text-card-foreground">
            No user distribution data
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            User statistics will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 text-center">
            <p className="text-3xl font-bold text-card-foreground">
              {totalUsers}
            </p>

            <p className="text-sm text-muted-foreground">
              Total registered users
            </p>
          </div>

          <div className="mb-6 flex h-4 overflow-hidden rounded-full bg-muted">
            {sortedRoles.map((item) => (
              <div
                key={item._id}
                title={`${formatRole(item._id)}: ${item.count}`}
                className={
                  roleConfig[item._id]?.color || "bg-gray-400"
                }
                style={{
                  width: `${(item.count / totalUsers) * 100}%`,
                }}
              />
            ))}
          </div>

          <div className="space-y-4">
            {sortedRoles.map((item, index) => {
              const percentage =
                (item.count / totalUsers) * 100;

              const color =
                roleConfig[item._id]?.color || "bg-gray-400";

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
                        {formatRole(item._id)}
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
