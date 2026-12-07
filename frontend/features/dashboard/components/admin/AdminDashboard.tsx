
"use client";

import { motion } from "framer-motion";
import { RefreshCw, ShieldCheck } from "lucide-react";

import { useDashboardAnalytics } from "../../hooks/useDashboardAnalytics";

import DashboardStats from "../DashboardStats";
import UserDistribution from "./UserDistribution";
import PlatformAnalytics from "./PlatformAnalytics";
import RecentUsers from "./RecentUsers";
import SystemActivity from "./SystemActivity";

export default function AdminDashboard() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardAnalytics("admin");

  // Loading state
  if (isPending) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-muted" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-32 rounded-xl bg-muted" />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-xl bg-muted" />
          <div className="h-80 rounded-xl bg-muted" />
        </div>

        <div className="h-72 rounded-xl bg-muted" />
      </div>
    );
  }

  // Error state
  if (isError || !data?.dashboard) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <RefreshCw className="h-7 w-7 text-muted-foreground" />
        </div>

        <h2 className="text-lg font-semibold text-card-foreground">
          Unable to load admin dashboard
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Something went wrong while loading the admin dashboard."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="btn-primary mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          {isFetching ? "Retrying..." : "Try Again"}
        </button>
      </div>
    );
  }

  const dashboard = data.dashboard;

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="ai-banner relative overflow-hidden rounded-2xl p-6 sm:p-8"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="h-5 w-5" />
            <span>Administration</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Platform Overview
          </h1>

          <p className="mt-3 text-sm leading-6 opacity-80 sm:text-base">
            Monitor users, job postings, applications, interviews,
            and overall platform activity from one place.
          </p>
        </div>
      </motion.section>

      {/* Platform statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-card-foreground">
            Platform Statistics
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Key metrics across the TalentAI platform.
          </p>
        </div>

        <DashboardStats stats={dashboard.stats} />
      </section>

      {/* User distribution and platform analytics */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <UserDistribution
          usersByRole={dashboard.usersByRole || []}
        />

        <PlatformAnalytics
          applicationsByStatus={
            dashboard.applicationsByStatus || []
          }
        />
      </section>

      {/* Recent users */}
      <section>
        <RecentUsers users={dashboard.recentUsers || []} />
      </section>

      {/* System activity */}
      <section>
        <SystemActivity
          activities={dashboard.recentPlatformActivities || []}
        />
      </section>
    </div>
  );
}
