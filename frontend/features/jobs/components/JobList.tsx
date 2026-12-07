
"use client";

import JobCard from "./JobCard";
import useJobs from "../hooks/useJobs";
import type { JobFilters } from "../job.types";

interface JobListProps {
  filters: JobFilters;
  onPageChange: (page: number) => void;
}

export default function JobList({
  filters,
  onPageChange,
}: JobListProps) {
  const { data, isLoading, isError, refetch } =
    useJobs(filters);

  if (isLoading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Unable to load jobs. Please try again.
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-xl bg-foreground px-5 py-2.5 text-sm text-background"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data?.jobs?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-12 text-center">
        <h3 className="font-semibold">No jobs found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {data.jobs.map((job) => (
          <JobCard key={job._id} job={job} />
        ))}
      </div>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            disabled={filters.page === 1}
            onClick={() =>
              onPageChange(Math.max(1, (filters.page ?? 1) - 1))
            }
            className="rounded-xl border border-border px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </span>

          <button
            disabled={data.page >= data.totalPages}
            onClick={() => onPageChange(data.page + 1)}
            className="rounded-xl border border-border px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
