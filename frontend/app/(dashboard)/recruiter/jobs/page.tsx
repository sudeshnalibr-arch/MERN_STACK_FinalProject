
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  CalendarDays,
  Pencil,
  Trash2,
  Eye,
  Users,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { motion } from "framer-motion";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { jobApi } from "@/features/jobs/job.api";
import { jobKeys } from "@/features/jobs/job.keys";
import useDeleteJob  from "@/features/jobs/hooks/useDeleteJob";

import type {
  Job,
  JobFilters,
  JobStatus,
} from "@/features/jobs/job.types";

const statusOptions: Array<"all" | JobStatus> = [
  "all",
  "published",
  "draft",
  "closed",
];

function StatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, string> = {
    published: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    draft: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    closed: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

export default function RecruiterJobsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | JobStatus>("all");
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();
  const deleteJob = useDeleteJob();

  const filters: JobFilters = useMemo(
    () => ({
      page,
      limit: 10,
      search: search.trim() || undefined,
      status: status === "all" ? undefined : status,
    }),
    [page, search, status]
  );

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [...jobKeys.lists(), "my-jobs", filters],
    queryFn: () => jobApi.getMyJobs(filters),
    staleTime: 60 * 1000,
  });

  const jobs = data?.jobs ?? [];

  const handleDelete = async (job: Job) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteJob.mutateAsync(job._id);
      await queryClient.invalidateQueries({
        queryKey: [...jobKeys.lists(), "my-jobs"],
      });
    } catch {
      // The mutation hook handles the error notification.
    }
  };

  const totalJobs = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const publishedCount = jobs.filter(
    (job) => job.status === "published"
  ).length;

  const draftCount = jobs.filter(
    (job) => job.status === "draft"
  ).length;

  const closedCount = jobs.filter(
    (job) => job.status === "closed"
  ).length;

  return (
    <motion.main
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            Recruiter Dashboard
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            My Jobs
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage your job postings and track their status.
          </p>
        </div>

        <Link
          href="/recruiter/jobs/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          <Plus size={18} />
          Post a Job
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Jobs"
          value={totalJobs}
          icon={BriefcaseBusiness}
          description="Jobs matching current filters"
        />

        <StatCard
          title="Published"
          value={publishedCount}
          icon={Eye}
          description="On the current page"
        />

        <StatCard
          title="Drafts"
          value={draftCount}
          icon={Pencil}
          description="On the current page"
        />

        <StatCard
          title="Closed"
          value={closedCount}
          icon={Users}
          description="On the current page"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search by job title, company or location..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-emerald-900"
            />
          </div>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as "all" | JobStatus);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option === "all"
                  ? "All Statuses"
                  : option.charAt(0).toUpperCase() + option.slice(1)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Job list */}
      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-700">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Your Job Postings
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {totalJobs} job(s) found
            </p>
          </div>

          {isFetching && (
            <Loader2 size={18} className="animate-spin text-emerald-600" />
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <AlertCircle size={35} className="text-red-500" />
            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              Unable to load your jobs
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Please check your connection and try again.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <BriefcaseBusiness size={42} className="text-emerald-500" />
            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              No jobs found
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {search || status !== "all"
                ? "Try changing your search or filters."
                : "You haven't posted any jobs yet. Create your first job posting to get started."}
            </p>

            {!search && status === "all" && (
              <Link
                href="/recruiter/jobs/create"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus size={17} />
                Post Your First Job
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-emerald-50/40 dark:hover:bg-slate-800/50 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {job.title}
                    </h3>
                    <StatusBadge status={job.status} />
                    {job.isFeatured && (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {job.company}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <BriefcaseBusiness size={14} />
                      {job.employmentType}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={14} />
                      Posted{" "}
                      {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/jobs/${job._id}`}
                    title="View job"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <Eye size={15} />
                    View
                  </Link>

                  <Link
                    href={`/recruiter/jobs/${job._id}/edit`}
                    title="Edit job"
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-900/30"
                  >
                    <Pencil size={15} />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(job)}
                    disabled={deleteJob.isPending}
                    title="Delete job"
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !isError && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40 dark:border-slate-700 dark:text-white"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40 dark:border-slate-700 dark:text-white"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.main>
  );
}
