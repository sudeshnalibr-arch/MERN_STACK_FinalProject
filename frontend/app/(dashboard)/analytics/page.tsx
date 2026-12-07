
"use client";

import { useSelector } from "react-redux";
import { motion } from "framer-motion";

import {
  Activity,
  AlertCircle,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  ChartNoAxesCombined,
  ClipboardCheck,
  FileText,
  GraduationCap,
  MessageSquareText,
  RefreshCw,
  Users,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

import { useDashboardAnalytics } from "@/features/dashboard/hooks/useDashboardAnalytics";

import type {
  DashboardRole,
  DashboardAnalyticsChart,
  DashboardStat,
} from "@/features/dashboard/dashboard.types";

// --------------------------------------------------
// ROLE CONFIGURATION
// --------------------------------------------------

const roleConfig: Record<
  DashboardRole,
  {
    title: string;
    description: string;
    icons: LucideIcon[];
  }
> = {
  candidate: {
    title: "My Progress",
    description:
      "Track your applications, interviews, and assessment performance.",
    icons: [
      FileText,
      CalendarCheck,
      CalendarClock,
      ClipboardCheck,
    ],
  },

  recruiter: {
    title: "Hiring Analytics",
    description:
      "Monitor your jobs, applications, and recruitment activity.",
    icons: [
      BriefcaseBusiness,
      FileText,
      CalendarClock,
      CalendarCheck,
    ],
  },

  interviewer: {
    title: "Interview Analytics",
    description:
      "Review your assigned interviews, interview progress, and feedback.",
    icons: [
      Users,
      CalendarClock,
      CalendarCheck,
      CalendarX,
    ],
  },

  admin: {
    title: "Platform Analytics",
    description:
      "Monitor users, jobs, applications, interviews, and platform activity.",
    icons: [
      Users,
      BriefcaseBusiness,
      FileText,
      CalendarCheck,
    ],
  },
};

const chartColors = [
  "#059669",
  "#3B82F6",
  "#8B5CF6",
  "#F59E0B",
  "#EF4444",
  "#0D9488",
  "#6366F1",
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function formatLabel(value: string) {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getChartLabel(
  item: Record<string, string | number>,
  chart: DashboardAnalyticsChart
) {
  const key = chart.xKey || chart.nameKey;

  if (key && item[key] !== undefined) {
    return formatLabel(String(item[key]));
  }

  return "Other";
}

function getChartValue(
  item: Record<string, string | number>,
  key: string
) {
  return Number(item[key] ?? 0);
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function AnalyticsStatCard({
  stat,
  icon: Icon,
  index,
}: {
  stat: DashboardStat;
  icon: LucideIcon;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">
            {stat.label}
          </p>

          <p className="mt-3 text-2xl font-bold text-card-foreground">
            {stat.value}
          </p>

          {stat.description && (
            <p className="mt-1 text-xs text-muted-foreground">
              {stat.description}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <Icon size={21} />
        </div>
      </div>
    </motion.div>
  );
}

// --------------------------------------------------
// BAR / LINE CHART
// --------------------------------------------------

function BarAnalyticsChart({
  chart,
}: {
  chart: DashboardAnalyticsChart;
}) {
  const series = chart.series ?? [];

  const values = chart.data.flatMap((item) =>
    series.map((itemSeries) =>
      getChartValue(item, itemSeries.dataKey)
    )
  );

  const maxValue = Math.max(1, ...values);

  if (!chart.data.length || !series.length) {
    return <ChartEmptyState />;
  }

  return (
    <div className="mt-6 space-y-5">
      {chart.data.map((item, index) => (
        <div key={`${chart.id}-${index}`}>
          <p className="mb-2 text-sm font-medium text-card-foreground">
            {getChartLabel(item, chart)}
          </p>

          <div className="space-y-2">
            {series.map((itemSeries, seriesIndex) => {
              const value = getChartValue(
                item,
                itemSeries.dataKey
              );

              const percentage = (value / maxValue) * 100;

              return (
                <div
                  key={itemSeries.dataKey}
                  className="flex items-center gap-3"
                >
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{
                        duration: 0.7,
                        delay: index * 0.06,
                      }}
                      className="h-full rounded-full"
                      style={{
                        backgroundColor:
                          chartColors[seriesIndex % chartColors.length],
                      }}
                    />
                  </div>

                  <span className="w-10 text-right text-sm font-semibold tabular-nums text-card-foreground">
                    {value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// --------------------------------------------------
// PIE CHART
// --------------------------------------------------

function PieAnalyticsChart({
  chart,
}: {
  chart: DashboardAnalyticsChart;
}) {
  const valueKey = chart.valueKey || "count";

  const entries = chart.data.map((item) => ({
    label: getChartLabel(item, chart),
    value: getChartValue(item, valueKey),
  }));

  const total = entries.reduce(
    (sum, item) => sum + item.value,
    0
  );

  if (!entries.length || total === 0) {
    return <ChartEmptyState />;
  }

  let currentPercentage = 0;

  const segments = entries.map((item, index) => {
    const start = currentPercentage;
    const percentage = (item.value / total) * 100;

    currentPercentage += percentage;

    return {
      ...item,
      percentage,
      color: chartColors[index % chartColors.length],
      start,
      end: currentPercentage,
    };
  });

  const gradient = segments
    .map(
      (item) =>
        `${item.color} ${item.start}% ${item.end}%`
    )
    .join(", ");

  return (
    <div className="mt-6 flex flex-col items-center gap-7 sm:flex-row">
      <div
        className="relative h-44 w-44 shrink-0 rounded-full"
        style={{
          background: `conic-gradient(${gradient})`,
        }}
        role="img"
        aria-label={`${chart.title}: ${total} total`}
      >
        <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-card">
          <span className="text-3xl font-bold text-card-foreground">
            {total}
          </span>

          <span className="text-xs text-muted-foreground">
            Total
          </span>
        </div>
      </div>

      <div className="w-full space-y-3">
        {segments.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: item.color }}
              />

              <span className="truncate text-sm text-card-foreground">
                {item.label}
              </span>
            </div>

            <span className="shrink-0 text-sm font-medium text-muted-foreground">
              {item.value} ({item.percentage.toFixed(1)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --------------------------------------------------
// CHART EMPTY STATE
// --------------------------------------------------

function ChartEmptyState() {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/30 px-5 py-10 text-center">
      <ChartNoAxesCombined
        size={30}
        className="mx-auto mb-3 text-muted-foreground"
      />

      <p className="text-sm font-medium text-card-foreground">
        No chart data available
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        Statistics will appear here when records are available.
      </p>
    </div>
  );
}

// --------------------------------------------------
// ANALYTICS CHART CARD
// --------------------------------------------------

function AnalyticsChartCard({
  chart,
  index,
}: {
  chart: DashboardAnalyticsChart;
  index: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-card-foreground">
            {chart.title}
          </h2>

          {chart.description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {chart.description}
            </p>
          )}
        </div>

        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <ChartNoAxesCombined size={20} />
        </div>
      </div>

      {chart.chartType === "pie" ? (
        <PieAnalyticsChart chart={chart} />
      ) : (
        <BarAnalyticsChart chart={chart} />
      )}
    </motion.section>
  );
}

// --------------------------------------------------
// MAIN ANALYTICS PAGE
// --------------------------------------------------

export default function AnalyticsPage() {
  // Read the authenticated user's role from Redux.
  const roleFromStore = useSelector(
    (state: {
      auth: {
        user?: {
          role?: string;
        } | null;
      };
    }) => state.auth?.user?.role
  );

  const validRoles: DashboardRole[] = [
    "candidate",
    "recruiter",
    "interviewer",
    "admin",
  ];

  const role = validRoles.includes(
    roleFromStore as DashboardRole
  )
    ? (roleFromStore as DashboardRole)
    : undefined;

  // The query stays disabled until the authenticated role is known.
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardAnalytics(role || "candidate", Boolean(role));

  const dashboard = data?.dashboard;

  const config = role ? roleConfig[role] : undefined;

  // Display only the first four overview statistics.
  const overviewStats = dashboard?.stats.slice(0, 4) ?? [];

  const analyticsCharts =
    dashboard?.analyticsCharts ?? [];

  if (!role || isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-52 animate-pulse rounded-lg bg-muted" />
          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-xl border border-border bg-card"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-xl border border-border bg-card"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <AlertCircle
          size={34}
          className="mx-auto mb-3 text-destructive"
        />

        <h2 className="font-semibold text-card-foreground">
          Unable to load analytics
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Something went wrong while retrieving analytics."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboard || !config) {
    return null;
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {config.title}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {config.description}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Activity size={15} />
          {isFetching ? "Updating..." : "Live dashboard data"}
        </div>
      </motion.div>

      {/* Four overview cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            A quick summary of your activity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {overviewStats.map((stat, index) => {
            const Icon =
              config.icons[index] ?? ChartNoAxesCombined;

            return (
              <AnalyticsStatCard
                key={stat.label}
                stat={stat}
                icon={Icon}
                index={index}
              />
            );
          })}
        </div>
      </section>

      {/* Graphical analytics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Detailed Analytics
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Graphical insights based on your account activity.
          </p>
        </div>

        {analyticsCharts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-5 py-12 text-center">
            <ChartNoAxesCombined
              size={34}
              className="mx-auto mb-3 text-muted-foreground"
            />

            <p className="font-medium text-card-foreground">
              No analytics available yet
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              Charts will appear here when dashboard records are available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {analyticsCharts.map((chart, index) => (
              <AnalyticsChartCard
                key={chart.id}
                chart={chart}
                index={index}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
