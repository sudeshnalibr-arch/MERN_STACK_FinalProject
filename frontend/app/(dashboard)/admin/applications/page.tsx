
"use client";

import { useState } from "react";
import {
  FileText,
  Search,
  Users,
  BriefcaseBusiness,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import RoleAccess from "@/features/dashboard/components/RoleAccess";

import { useApplications } from "@/features/applications/hooks/useApplications";
import { useUpdateApplicationStatus } from "@/features/applications/hooks/useUpdateApplicationStatus";

import ApplicationStatus from "@/features/applications/components/ApplicationStatus";

import type {
  Application,
  ApplicationFilters,
  ApplicationStatus as Status,
} from "@/features/applications/application.types";

const statuses: Status[] = [
  "applied",
  "under-review",
  "shortlisted",
  "interview-scheduled",
  "selected",
  "rejected",
  "withdrawn",
];

export default function AdminApplicationsPage() {
  const [filters, setFilters] = useState<ApplicationFilters>({
    page: 1,
    limit: 10,
  });

  const [searchInput, setSearchInput] = useState("");

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useApplications(filters);

  const updateMutation = useUpdateApplicationStatus();

  const applications = data?.applications ?? [];
  const pagination = data?.pagination;

  function updateFilter(
    key: keyof ApplicationFilters,
    value: string,
  ) {
    setFilters((current) => ({
      ...current,
      [key]: value || undefined,
      page: 1,
    }));
  }

  function handleSearch(value: string) {
    setSearchInput(value);

    setFilters((current) => ({
      ...current,
      search: value || undefined,
      page: 1,
    }));
  }

  function handleStatusUpdate(
    applicationId: string,
    status: Status,
  ) {
    updateMutation.mutate({
      id: applicationId,
      payload: { status },
    });
  }

  return (
    <RoleAccess allowedRoles={["admin"]}>
      <div className="space-y-7 p-4 sm:p-6 lg:p-8">

        {/* Heading */}
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <FileText size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Manage Applications
              </h1>

              <p className="text-sm text-muted-foreground">
                Monitor and manage job applications across the platform.
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Applications"
            value={pagination?.totalApplications ?? 0}
            icon={<FileText size={20} />}
          />

          <StatCard
            title="Applications on This Page"
            value={applications.length}
            icon={<Users size={20} />}
          />

          <StatCard
            title="Jobs Represented"
            value={
              new Set(
                applications.map((application) =>
                  typeof application.jobId === "string"
                    ? application.jobId
                    : application.jobId?._id ?? application.job?._id,
                ),
              ).size
            }
            icon={<BriefcaseBusiness size={20} />}
          />
        </div>

        {/* Search and filters */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">
            Search and filter applications
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <input
                value={searchInput}
                onChange={(event) =>
                  handleSearch(event.target.value)
                }
                placeholder="Search candidate or job..."
                className="form-input pl-11"
              />
            </div>

            <select
              value={filters.status ?? ""}
              onChange={(event) =>
                updateFilter("status", event.target.value)
              }
              className="form-input"
            >
              <option value="">All statuses</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("-", " ")}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Error state */}
        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950">
            <p className="text-sm text-red-700 dark:text-red-300">
              Unable to load applications. Please try again.
            </p>

            <button
              onClick={() => refetch()}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Update error */}
        {updateMutation.isError && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            Unable to update application status. Please try again.
          </p>
        )}

        {/* Applications */}
        {!isError && (
          <section className="overflow-hidden rounded-2xl border border-border bg-card">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
              <div>
                <h2 className="font-semibold text-foreground">
                  All Applications
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {pagination?.totalApplications ?? 0} applications found
                </p>
              </div>

              <button
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {isLoading ? (
              <div className="space-y-4 p-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-xl bg-muted"
                  />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="p-12 text-center">
                <FileText
                  size={40}
                  className="mx-auto text-muted-foreground"
                />

                <h3 className="mt-4 font-semibold">
                  No applications found
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  There are no applications matching your filters.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {applications.map((application) => (
                  <AdminApplicationCard
                    key={application._id}
                    application={application}
                    isUpdating={
                      updateMutation.isPending &&
                      updateMutation.variables?.id === application._id
                    }
                    onStatusChange={handleStatusUpdate}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5">
                <p className="text-sm text-muted-foreground">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </p>

                <div className="flex gap-2">
                  <button
                    disabled={pagination.currentPage <= 1}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: Math.max(1, (current.page ?? 1) - 1),
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <button
                    disabled={
                      pagination.currentPage >= pagination.totalPages
                    }
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: (current.page ?? 1) + 1,
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </RoleAccess>
  );
}

/* Application card */

function AdminApplicationCard({
  application,
  isUpdating,
  onStatusChange,
}: {
  application: Application;
  isUpdating: boolean;
  onStatusChange: (id: string, status: Status) => void;
}) {
  const candidate =
    application.candidate ??
    (typeof application.candidateId === "object"
      ? application.candidateId
      : null);

  const job =
    application.job ??
    (typeof application.jobId === "object"
      ? application.jobId
      : null);

  const resume =
    application.resume ??
    (typeof application.resumeId === "object"
      ? application.resumeId
      : null);

  return (
    <article className="space-y-4 p-5 transition hover:bg-muted/20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-foreground">
            {candidate?.name ?? "Candidate"}
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            {candidate?.email ?? "Email unavailable"}
          </p>

          <div className="mt-3 space-y-1 text-sm">
            <p>
              <span className="text-muted-foreground">Job: </span>
              <span className="font-medium">
                {job?.title ?? "Job unavailable"}
              </span>
            </p>

            <p className="text-muted-foreground">
              {job?.company ?? "Company unavailable"}
              {job?.location ? ` · ${job.location}` : ""}
            </p>
          </div>
        </div>

        <ApplicationStatus status={application.status} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">
            Applied on
          </p>

          <p className="text-sm">
            {new Date(
              application.appliedAt ?? application.createdAt,
            ).toLocaleDateString()}
          </p>
        </div>

        {resume?.fileUrl && (
          <a
            href={resume.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            View resume
          </a>
        )}

        <div className="flex items-center gap-2">
          <label className="text-xs text-muted-foreground">
            Update status
          </label>

          <select
            aria-label={`Update status for ${candidate?.name ?? "candidate"}`}
            className="form-input max-w-[190px]"
            value={application.status}
            disabled={
              isUpdating ||
              ["selected", "rejected", "withdrawn"].includes(
                application.status,
              )
            }
            onChange={(event) =>
              onStatusChange(
                application._id,
                event.target.value as Status,
              )
            }
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("-", " ")}
              </option>
            ))}
          </select>
        </div>

        {isUpdating && (
          <span className="text-xs text-muted-foreground">
            Updating...
          </span>
        )}
      </div>
    </article>
  );
}

/* Statistics card */

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="dashboard-card rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>

        <div className="rounded-lg bg-emerald-100 p-2 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-foreground">
        {value}
      </p>
    </div>
  );
}
