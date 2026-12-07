
"use client";

import Link from "next/link";
import {
  MapPin,
  BriefcaseBusiness,
  Clock3,
  CalendarDays,
  ArrowLeft,
} from "lucide-react";

import useJob from "../hooks/useJob";

interface JobDetailsProps {
  jobId: string;
}

export default function JobDetails({ jobId }: JobDetailsProps) {
  const { data: job, isLoading, isError, refetch } =
    useJob(jobId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse space-y-4 p-6">
        <div className="h-10 w-2/3 rounded-lg bg-muted" />
        <div className="h-5 w-1/3 rounded-lg bg-muted" />
        <div className="h-64 rounded-2xl bg-muted" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <h2 className="text-xl font-semibold">
          Unable to load this job
        </h2>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-xl bg-foreground px-5 py-2.5 text-sm text-background"
        >
          Try again
        </button>
      </div>
    );
  }

  const salary =
    job.salary?.min || job.salary?.max
      ? `${job.salary.currency} ${
          job.salary.min?.toLocaleString("en-IN") ?? "Not specified"
        } - ${
          job.salary.max?.toLocaleString("en-IN") ?? "Not specified"
        }`
      : "Not disclosed";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back to jobs
      </Link>

      <div className="dashboard-card rounded-3xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row">
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {job.employmentType}
              </span>

              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                {job.workplaceType}
              </span>

              {job.isFeatured && (
                <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300">
                  Featured
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">
              {job.title}
            </h1>

            <p className="mt-2 text-muted-foreground">
              {job.company}
            </p>
          </div>

          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <BriefcaseBusiness size={30} />
          </div>
        </div>

        <div className="mt-7 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          <p className="flex items-center gap-3 text-sm">
            <MapPin className="text-emerald-700 dark:text-emerald-400" />
            {job.location}
          </p>

          <p className="flex items-center gap-3 text-sm">
            <BriefcaseBusiness className="text-emerald-700 dark:text-emerald-400" />
            {job.employmentType}
          </p>

          <p className="flex items-center gap-3 text-sm">
            <Clock3 className="text-emerald-700 dark:text-emerald-400" />
            {job.experience.min}
            {job.experience.max !== undefined
              ? ` - ${job.experience.max}`
              : "+"}{" "}
            years experience
          </p>

          <p className="flex items-center gap-3 text-sm">
            <CalendarDays className="text-emerald-700 dark:text-emerald-400" />
            {job.applicationDeadline
              ? new Date(job.applicationDeadline).toLocaleDateString()
              : "No deadline specified"}
          </p>
        </div>

        <div className="mt-6 rounded-2xl bg-muted/60 p-4">
          <p className="text-sm text-muted-foreground">
            Salary range
          </p>
          <p className="mt-1 font-semibold">{salary}</p>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold">
            Job description
          </h2>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
            {job.description}
          </p>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold">
            Required skills
          </h2>

          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg bg-emerald-100 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-sm text-muted-foreground">
            {job.openings} opening(s) available
          </p>

          <Link
            href={`/jobs/${job._id}/apply`}
            className="rounded-xl bg-[#111111] px-7 py-3 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Apply for this job
          </Link>
        </div>
      </div>
    </div>
  );
}
