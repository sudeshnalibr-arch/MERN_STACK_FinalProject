
"use client";

import { useApplication } from "../hooks/useApplication";
import { useWithdrawApplication } from "../hooks/useWithdrawApplication";

import ApplicationStatus from "./ApplicationStatus";

interface ApplicationDetailsProps {
  applicationId: string;
}

export default function ApplicationDetails({
  applicationId,
}: ApplicationDetailsProps) {
  const { data, isLoading, isError } =
    useApplication(applicationId);

  const withdrawMutation = useWithdrawApplication();

  if (isLoading) {
    return <p>Loading application...</p>;
  }

  if (isError || !data) {
    return <p>Unable to load application details.</p>;
  }

  const canWithdraw = ![
    "accepted",
    "rejected",
    "withdrawn",
  ].includes(data.status);

  const appliedDate = data.appliedAt ?? data.createdAt;

  function handleWithdraw() {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (confirmed) {
      withdrawMutation.mutate(applicationId);
    }
  }

  return (
    <div className="dashboard-card space-y-6 p-6">
      <div>
        <h2 className="text-xl font-semibold">
          {data.job?.title ?? "Application details"}
        </h2>

        <p className="mt-1 text-muted-foreground">
          {data.job?.company ?? "Company unavailable"}
        </p>

        {data.job?.location && (
          <p className="mt-1 text-sm text-muted-foreground">
            {data.job.location}
          </p>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm text-muted-foreground">
          Application status
        </p>

        <ApplicationStatus status={data.status} />
      </div>

      <div>
        <p className="text-sm font-medium">Applied on</p>

        <p className="text-sm text-muted-foreground">
          {new Date(appliedDate).toLocaleDateString()}
        </p>
      </div>

      {data.resume && (
        <div>
          <p className="mb-1 text-sm font-medium">
            Submitted resume
          </p>

          {data.resume.fileUrl ? (
            <a
              href={data.resume.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-emerald-700 hover:underline dark:text-emerald-400"
            >
              {data.resume.fileName}
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">
              {data.resume.fileName} — builder resume
            </p>
          )}
        </div>
      )}

      {data.coverLetter && (
        <div>
          <p className="mb-2 text-sm font-medium">
            Cover letter
          </p>

          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {data.coverLetter}
          </p>
        </div>
      )}

      {data.recruiterNotes && (
        <div>
          <p className="mb-2 text-sm font-medium">
            Recruiter notes
          </p>

          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {data.recruiterNotes}
          </p>
        </div>
      )}

      {canWithdraw && (
        <button
          type="button"
          disabled={withdrawMutation.isPending}
          onClick={handleWithdraw}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950"
        >
          {withdrawMutation.isPending
            ? "Withdrawing..."
            : "Withdraw application"}
        </button>
      )}

      {withdrawMutation.isError && (
        <p className="form-error">
          Unable to withdraw application. Please try again.
        </p>
      )}
    </div>
  );
}
