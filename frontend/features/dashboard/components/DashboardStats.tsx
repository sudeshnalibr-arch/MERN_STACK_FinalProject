import type { DashboardStat } from "../dashboard.types";
import StatCard from "./StatCard";

interface DashboardStatsProps {
  stats: DashboardStat[];
}

export default function DashboardStats({
  stats,
}: DashboardStatsProps) {
  if (!stats.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No statistics available yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.label} stat={stat} />
      ))}
    </div>
  );
}