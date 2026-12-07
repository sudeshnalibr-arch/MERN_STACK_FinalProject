import type { Application } from "../application.types";
import ApplicationCard from "./ApplicationCard";

interface ApplicationListProps {
  applications: Application[];
}

export default function ApplicationList({
  applications,
}: ApplicationListProps) {
  if (!applications.length) {
    return (
      <div className="dashboard-card p-10 text-center">
        <h3 className="font-semibold">No applications found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Your submitted job applications will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <ApplicationCard
          key={application._id}
          application={application}
        />
      ))}
    </div>
  );
}