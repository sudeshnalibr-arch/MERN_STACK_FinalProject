
"use client";

import { motion } from "framer-motion";
import {
  Users,
  UserRound,
  BriefcaseBusiness,
  UserCheck,
  ShieldCheck,
} from "lucide-react";

import UserTable from "@/features/users/components/UserTable";
import useUsers from "@/features/users/hooks/useUsers";

function StatCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl border border-[#DDF7EE] bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#E8F7BE] p-3 dark:bg-emerald-950">
          <Icon className="h-5 w-5 text-emerald-800 dark:text-emerald-400" />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function AdminUsersPage() {
  const { data, isLoading } = useUsers({
    page: 1,
    limit: 1,
  });

  const totalUsers = data?.total ?? 0;

  return (
    <motion.main
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          Admin Dashboard
        </p>

        <h1 className="mt-1 text-3xl font-bold text-slate-950 dark:text-white">
          User Management
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Manage registered users, review account information,
          monitor account status and maintain platform access.
        </p>
      </div>

      {/* Overview */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#CEFBD4] bg-gradient-to-br from-[#E8F7BE] to-[#CEFBD4] p-5 shadow-sm dark:border-emerald-900 dark:from-slate-800 dark:to-emerald-950"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Total Registered Users
            </p>

            <Users className="h-5 w-5 text-emerald-800 dark:text-emerald-400" />
          </div>

          <p className="mt-4 text-3xl font-bold text-slate-950 dark:text-white">
            {isLoading ? "..." : totalUsers}
          </p>

          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Across all platform roles
          </p>
        </motion.div>

        <StatCard
          title="Candidates"
          description="Job seekers and applicants"
          icon={UserRound}
        />

        <StatCard
          title="Recruiters"
          description="Employers posting opportunities"
          icon={BriefcaseBusiness}
        />

        <StatCard
          title="Interviewers"
          description="Interview and assessment evaluators"
          icon={UserCheck}
        />
      </div>

      {/* User table */}
      <UserTable />

      {/* Admin information */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="flex items-start gap-3 rounded-2xl border border-[#DDF7EE] bg-[#F8F9E9] p-5 dark:border-slate-700 dark:bg-slate-900"
      >
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />

        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Administrator access
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
            User deletion and account-management operations should be
            restricted to authorized administrators. All permissions
            must also be verified by the backend.
          </p>
        </div>
      </motion.div>
    </motion.main>
  );
}
