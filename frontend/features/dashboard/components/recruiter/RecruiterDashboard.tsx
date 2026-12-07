
"use client";

import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  RefreshCw,
  Users,
} from "lucide-react";

import { useDashboardAnalytics } from "../../hooks/useDashboardAnalytics";

import DashboardStats from "../DashboardStats";
import JobPerformance from "./JobPerformance";
import RecentApplicants from "./RecentApplicants";
import HiringPipeline from "./HiringPipeline";

export default function RecruiterDashboard() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardAnalytics("recruiter");

  // Loading state
  if (isPending) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-muted" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 rounded-xl bg-muted"
            />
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
          Unable to load recruiter dashboard
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Something went wrong while loading your dashboard."}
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
            <BriefcaseBusiness className="h-5 w-5" />
            <span>Recruiter Dashboard</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Manage your hiring process
          </h1>

          <p className="mt-3 text-sm leading-6 opacity-80 sm:text-base">
            Track your job performance, review applicants,
            and manage your recruitment pipeline from one place.
          </p>
        </div>
      </motion.section>

      {/* Recruiter statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-card-foreground">
            Hiring Overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            An overview of your jobs, applications, and interviews.
          </p>
        </div>

        <DashboardStats stats={dashboard.stats} />
      </section>

      {/* Job performance and hiring pipeline */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <JobPerformance
          jobs={dashboard.applicationsPerJob || []}
        />

        <HiringPipeline
          applicationsByStatus={
            dashboard.applicationsByStatus || []
          }
        />
      </section>

      {/* Recent applicants */}
      <section>
        <RecentApplicants
          applicants={dashboard.recentApplications || []}
        />
      </section>

      {/* Quick recruitment reminder */}
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-secondary p-2.5 text-primary">
            <Users size={21} />
          </div>

          <div>
            <h3 className="font-semibold text-card-foreground">
              Keep your hiring process moving
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Review new applications and move suitable candidates
              to the next stage.
            </p>
          </div>
        </div>

        <a
          href="/candidates"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          View candidates
        </a>
      </section>
    </div>
  );
}
