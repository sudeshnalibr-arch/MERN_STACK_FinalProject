import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";

import type { Application } from "../application.types";
import ApplicationStatus from "./ApplicationStatus";

interface ApplicationCardProps {
  application: Application;
}

export default function ApplicationCard({
  application,
}: ApplicationCardProps) {
  const job = application.job;

  return (
    <article className="dashboard-card space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">
            {job?.title ?? "Job application"}
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            {job?.company ?? "Company information unavailable"}
          </p>
        </div>

        <ApplicationStatus status={application.status} />
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        {job?.location && (
          <span className="flex items-center gap-1">
            <MapPin size={15} />
            {job.location}
          </span>
        )}

        <span className="flex items-center gap-1">
          <CalendarDays size={15} />
          Applied on{" "}
          {new Date(application.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="flex justify-end">
        <Link
          href={`/candidate/applications/${application._id}`}
          className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
        >
          View application →
        </Link>
      </div>
    </article>
  );
}