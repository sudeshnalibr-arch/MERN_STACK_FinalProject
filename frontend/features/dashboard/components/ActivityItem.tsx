import Link from "next/link";

import type { DashboardActivity } from "../dashboard.types";

interface ActivityItemProps {
  activity: DashboardActivity;
}

export default function ActivityItem({
  activity,
}: ActivityItemProps) {
  const content = (
    <div className="flex items-start gap-3 border-b py-4 last:border-0">
      <div className="mt-1 size-2 shrink-0 rounded-full bg-primary" />

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold">
          {activity.title}
        </h3>

        <p className="mt-1 text-sm text-muted-foreground">
          {activity.description}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          {new Date(activity.createdAt).toLocaleString()}
        </p>
      </div>
    </div>
  );

  return activity.link ? (
    <Link href={activity.link} className="block hover:bg-muted/30">
      {content}
    </Link>
  ) : (
    content
  );
}