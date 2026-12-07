import type { DashboardStat } from "../dashboard.types";

interface StatCardProps {
  stat: DashboardStat;
}

export default function StatCard({ stat }: StatCardProps) {
  const trendColor =
    stat.trend === "up"
      ? "text-green-600"
      : stat.trend === "down"
        ? "text-red-600"
        : "text-muted-foreground";

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <p className="text-sm text-muted-foreground">
        {stat.label}
      </p>

      <p className="mt-3 text-3xl font-bold">
        {stat.value}
      </p>

      {stat.description && (
        <p className="mt-2 text-xs text-muted-foreground">
          {stat.description}
        </p>
      )}

      {stat.change !== undefined && (
        <p className={`mt-2 text-xs font-medium ${trendColor}`}>
          {stat.change > 0 ? "+" : ""}
          {stat.change}% compared with previous period
        </p>
      )}
    </div>
  );
}