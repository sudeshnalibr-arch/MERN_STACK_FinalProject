"use client";

import type { DashboardRole } from "../dashboard.types";

import { useDashboardAnalytics } from "../hooks/useDashboardAnalytics";

import DashboardStats from "./DashboardStats";
import DashboardChart from "./DashboardChart";
import RecentActivity from "./RecentActivity";
import DashboardSkeleton from "./DashboardSkeleton";
import QuickActions from "./QuickActions";

interface DashboardOverviewProps {
  role: DashboardRole;
}

export default function DashboardOverview({
  role,
}: DashboardOverviewProps) {
  const { data, isLoading, isError, refetch } =
    useDashboardAnalytics(role);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data?.dashboard) {
  return (
    <div className="rounded-xl border p-6">
      <p className="font-semibold">
        Unable to load dashboard analytics.
      </p>

      <p className="mt-2 text-sm text-muted-foreground">
        Please check your connection or try again.
      </p>

      <button
        type="button"
        onClick={() => refetch()}
        className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
  const dashboard = data.dashboard;

  return (
    <div className="space-y-8">

      <DashboardStats stats={dashboard.stats} />

      {dashboard.chart && (
        <DashboardChart chart={dashboard.chart} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity activities={dashboard.recentActivities} />

        <QuickActions role={role} />
      </div>
    </div>
  );
}