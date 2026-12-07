
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  Eye,
  RefreshCw,
} from "lucide-react";

import useJobs from "@/features/jobs/hooks/useJobs";
import useDeleteJob from "@/features/jobs/hooks/useDeleteJob";

import type {
  Job,
  JobFilters,
  JobStatus,
} from "@/features/jobs/job.types";

export default function AdminJobsPage() {
  const [filters, setFilters] = useState<JobFilters>({
    page: 1,
    limit: 10,
  });

  const [searchInput, setSearchInput] = useState("");

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useJobs(filters);

  const deleteJob = useDeleteJob();

  function updateFilter(
    key: keyof JobFilters,
    value: string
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

  async function handleDelete(job: Job) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteJob.mutateAsync(job._id);
    } catch {
      // The mutation error is displayed below.
    }
  }

  const jobs = data?.jobs ?? [];

  return (
    <motion.main
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-7 p-4 sm:p-6 lg:p-8"
    >
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Manage Jobs
              </h1>

              <p className="text-sm text-muted-foreground">
                Manage all job postings across the platform.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/admin/jobs/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <Plus size={18} />
          Create Job
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Jobs"
          value={data?.total ?? 0}
          icon={<BriefcaseBusiness size={20} />}
        />

        <StatCard
          title="Published Jobs"
          value={jobs.filter((job) => job.status === "published").length}
          icon={<Eye size={20} />}
        />

        <StatCard
          title="Draft Jobs"
          value={jobs.filter((job) => job.status === "draft").length}
          icon={<Pencil size={20} />}
        />

        <StatCard
          title="Closed Jobs"
          value={jobs.filter((job) => job.status === "closed").length}
          icon={<BriefcaseBusiness size={20} />}
        />
      </div>

      {/* Search and filters */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">
          Search and filter jobs
        </h2>

        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <input
            value={searchInput}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search job title, company or skills..."
            className="form-input pl-11"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            value={filters.location ?? ""}
            onChange={(event) =>
              updateFilter("location", event.target.value)
            }
            placeholder="Filter by location"
            className="form-input"
          />

          <select
            value={filters.employmentType ?? ""}
            onChange={(event) =>
              updateFilter("employmentType", event.target.value)
            }
            className="form-input"
          >
            <option value="">All employment types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>

          <select
            value={filters.workplaceType ?? ""}
            onChange={(event) =>
              updateFilter("workplaceType", event.target.value)
            }
            className="form-input"
          >
            <option value="">All workplace types</option>
            <option value="onsite">On-site</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
          </select>

          <select
            value={filters.status ?? ""}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as JobStatus
              )
            }
            className="form-input"
          >
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </section>

      {/* Error message */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950">
          <p className="text-sm text-red-700 dark:text-red-300">
            Unable to load jobs. Please try again.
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

      {/* Delete error */}
      {deleteJob.isError && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          Unable to delete the job. Please try again.
        </p>
      )}

      {/* Jobs table */}
      {!isError && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
            <div>
              <h2 className="font-semibold text-foreground">
                All Job Postings
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {data?.total ?? 0} jobs found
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
                  className="h-16 animate-pulse rounded-xl bg-muted"
                />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center">
              <BriefcaseBusiness
                size={40}
                className="mx-auto text-muted-foreground"
              />

              <h3 className="mt-4 font-semibold">
                No jobs found
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Try changing your filters or create a new job.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-muted/60 text-muted-foreground">
                    <tr>
                      <th className="px-5 py-4 font-medium">Job</th>
                      <th className="px-5 py-4 font-medium">Location</th>
                      <th className="px-5 py-4 font-medium">Type</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">Featured</th>
                      <th className="px-5 py-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {jobs.map((job) => (
                      <tr
                        key={job._id}
                        className="border-t border-border transition hover:bg-muted/30"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-foreground">
                            {job.title}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {job.company}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <MapPin size={15} />
                            {job.location}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-foreground">
                            {job.employmentType}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {job.workplaceType}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={job.status} />
                        </td>

                        <td className="px-5 py-4">
                          {job.isFeatured ? (
                            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                              Featured
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              No
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/jobs/${job._id}`}
                              title="View job"
                              className="rounded-lg border border-border p-2 hover:bg-muted"
                            >
                              <Eye size={16} />
                            </Link>

                            <Link
                              href={`/admin/jobs/${job._id}/edit`}
                              title="Edit job"
                              className="rounded-lg border border-border p-2 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              type="button"
                              title="Delete job"
                              disabled={deleteJob.isPending}
                              onClick={() => handleDelete(job)}
                              className="rounded-lg border border-border p-2 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {data && data.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5">
                  <p className="text-sm text-muted-foreground">
                    Page {data.page} of {data.totalPages}
                  </p>

                  <div className="flex gap-2">
                    <button
                      disabled={(filters.page ?? 1) <= 1}
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          page: Math.max(1, (current.page ?? 1) - 1),
                        }))
                      }
                      className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <button
                      disabled={data.page >= data.totalPages}
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          page: (current.page ?? 1) + 1,
                        }))
                      }
                      className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </motion.main>
  );
}

/* Reusable statistics card */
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

/* Reusable job status badge */
function StatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, string> = {
    published:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    draft:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
    closed:
      "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
