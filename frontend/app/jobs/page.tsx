
"use client";

import { useState } from "react";

import JobSearch from "@/features/jobs/components/JobSearch";
import JobFilters from "@/features/jobs/components/JobFilters";
import JobList from "@/features/jobs/components/JobList";
import type { JobFilters as JobFiltersType } from "@/features/jobs/job.types";

export default function JobsPage() {
  const [filters, setFilters] = useState<JobFiltersType>({
    page: 1,
    limit: 9,
  });

  function handleSearch(value: string) {
    setFilters((previous) => ({
      ...previous,
      search: value || undefined,
      page: 1,
    }));
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Find your next opportunity
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Explore jobs
          </h1>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            Discover opportunities that match your skills,
            experience and career goals.
          </p>
        </section>

        <section className="space-y-4 rounded-3xl border border-border bg-card p-5">
          <JobSearch
            value={filters.search ?? ""}
            onChange={handleSearch}
          />

          <JobFilters
            filters={filters}
            onChange={(newFilters) =>
              setFilters((previous) => ({
                ...previous,
                ...newFilters,
              }))
            }
          />
        </section>

        <JobList
          filters={filters}
          onPageChange={(page) =>
            setFilters((previous) => ({
              ...previous,
              page,
            }))
          }
        />
      </div>
    </main>
  );
}
