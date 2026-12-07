"use client";

import { useState } from "react";

import { useApplications } from "../hooks/useApplications";
import { useUpdateApplicationStatus } from "../hooks/useUpdateApplicationStatus";

import ApplicationStatus from "./ApplicationStatus";

import type {
  ApplicationFilters,
  ApplicationStatus as Status,
} from "../application.types";

const filterStatuses: Status[] = [
  "applied",
  "reviewing",
  "shortlisted",
  "interview",
  "accepted",
  "rejected",
  "withdrawn",
];

// These are the statuses accepted by your backend
// updateApplicationStatusSchema.
const updateStatuses: Status[] = [
  "reviewing",
  "shortlisted",
  "interview",
  "accepted",
  "rejected",
];

export default function ApplicantList() {
  const [filters, setFilters] = useState<ApplicationFilters>({
    page: 1,
    limit: 10,
  });

  const { data, isLoading, isError, refetch } = useApplications(filters);

  const updateMutation = useUpdateApplicationStatus();

  const updateStatus = (id: string, status: Status) => {
    updateMutation.mutate({
      id,
      payload: { status },
    });
  };

  if (isLoading) {
    return <p>Loading applicants...</p>;
  }

  if (isError) {
    return (
      <div className="dashboard-card p-6">
        <p>Unable to load applicants.</p>

        <button
          type="button"
          onClick={() => refetch()}
          className="btn-primary mt-3 px-4 py-2"
        >
          Try again
        </button>
      </div>
    );
  }

  const applications = data?.applications ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Job Applicants</h2>

        <select
          className="form-input max-w-xs"
          value={filters.status ?? ""}
          onChange={(event) =>
            setFilters((previous) => ({
              ...previous,
              status: (event.target.value || undefined) as Status | undefined,
              page: 1,
            }))
          }
        >
          <option value="">All statuses</option>

          {filterStatuses.map((status) => (
            <option key={status} value={status}>
              {status === "applied"
                ? "Applied"
                : status === "reviewing"
                  ? "Under Review"
                  : status === "interview"
                    ? "Interview"
                    : status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {applications.length === 0 ? (
        <div className="dashboard-card p-8 text-center">
          No applicants found.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => {
            const isFinalStatus = [
              "accepted",
              "rejected",
              "withdrawn",
            ].includes(application.status);

            return (
              <article
                key={application._id}
                className="dashboard-card space-y-4 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      {application.candidate?.name ?? "Candidate"}
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      {application.candidate?.email ?? "Email unavailable"}
                    </p>

                    <p className="mt-2 text-sm">
                      Job: {application.job?.title ?? "Job unavailable"}
                    </p>
                  </div>

                  <ApplicationStatus status={application.status} />
                </div>

                {application.resume && (
                  <div>
                    {application.resume.fileUrl ? (
                      <a
                        href={application.resume.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        View candidate resume
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Resume: {application.resume.fileName} (builder resume)
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-sm font-medium">Update status:</label>

                  <select
                    aria-label="Update applicant status"
                    className="form-input max-w-xs"
                    value={application.status}
                    disabled={updateMutation.isPending || isFinalStatus}
                    onChange={(event) =>
                      updateStatus(
                        application._id,
                        event.target.value as Status,
                      )
                    }
                  >
                    {["applied", "withdrawn"].includes(application.status) && (
                      <option value={application.status} disabled>
                        {application.status === "applied"
                          ? "Applied"
                          : "Withdrawn"}
                      </option>
                    )}

                    {updateStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status === "reviewing"
                          ? "Under Review"
                          : status === "interview"
                            ? "Interview"
                            : status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>

                  {updateMutation.isPending && (
                    <span className="text-xs text-muted-foreground">
                      Updating...
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={data.pagination.currentPage <= 1}
            onClick={() =>
              setFilters((previous) => ({
                ...previous,
                page: (previous.page ?? 1) - 1,
              }))
            }
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm">
            Page {data.pagination.currentPage} of {data.pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={data.pagination.currentPage >= data.pagination.totalPages}
            onClick={() =>
              setFilters((previous) => ({
                ...previous,
                page: (previous.page ?? 1) + 1,
              }))
            }
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {updateMutation.isError && (
        <p className="form-error">Unable to update application status.</p>
      )}
    </div>
  );
}
