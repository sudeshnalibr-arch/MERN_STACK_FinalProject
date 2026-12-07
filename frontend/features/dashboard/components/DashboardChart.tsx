import type { DashboardChartData } from "../dashboard.types";

interface DashboardChartProps {
  chart: DashboardChartData;
}

export default function DashboardChart({
  chart,
}: DashboardChartProps) {
  const maxValue = Math.max(
    1,
    ...chart.points.map((point) => point.value)
  );

  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold">{chart.title}</h2>

      {!chart.points.length ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No chart data available.
        </p>
      ) : (
        <div className="mt-6 flex h-56 items-end gap-3 overflow-x-auto">
          {chart.points.map((point) => (
            <div
              key={point.label}
              className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-xs font-medium">
                {point.value}
              </span>

              <div className="flex h-40 w-full items-end rounded-t-md bg-muted">
                <div
                  className="w-full rounded-t-md bg-primary transition-all"
                  style={{
                    height: `${(point.value / maxValue) * 100}%`,
                    minHeight: point.value > 0 ? "4px" : "0",
                  }}
                />
              </div>

              <span className="max-w-full truncate text-xs text-muted-foreground">
                {point.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}