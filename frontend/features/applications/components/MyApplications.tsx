"use client";

import { useState } from "react";

import { useMyApplications } from "../hooks/useMyApplications";
import type { ApplicationFilters as Filters } from "../application.types";

import ApplicationFilters from "./ApplicationFilters";
import ApplicationList from "./ApplicationList";

export default function MyApplications() {
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 10,
  });

  const { data, isLoading, isError, refetch } =
    useMyApplications(filters);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading applications...</p>;
  }

  if (isError) {
    return (
      <div className="dashboard-card p-6">
        <p>Unable to load your applications.</p>
        <button
          onClick={() => refetch()}
          className="btn-primary mt-3 px-4 py-2"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ApplicationFilters
        filters={filters}
        onChange={setFilters}
      />

      <ApplicationList
        applications={data?.applications ?? []}
      />

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            disabled={data.pagination.currentPage <= 1}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                page: (prev.page ?? 1) - 1,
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
            disabled={data.pagination.currentPage >= data.pagination.totalPages}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                page: (prev.page ?? 1) + 1,
              }))
            }
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}