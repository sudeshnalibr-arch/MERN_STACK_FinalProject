import type { DashboardActivity } from "../dashboard.types";
import ActivityItem from "./ActivityItem";

interface RecentActivityProps {
  activities: DashboardActivity[];
}

export default function RecentActivity({
  activities,
}: RecentActivityProps) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold">Recent Activity</h2>

      {!activities.length ? (
        <p className="mt-5 text-sm text-muted-foreground">
          No recent activities.
        </p>
      ) : (
        <div className="mt-3">
          {activities.map((activity) => (
            <ActivityItem
              key={activity._id}
              activity={activity}
            />
          ))}
        </div>
      )}
    </section>
  );
}
