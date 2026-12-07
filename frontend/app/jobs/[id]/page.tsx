

"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  IndianRupee,
  GraduationCap,
  Building2,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import useJob from "@/features/jobs/hooks/useJob";

const formatDate = (date?: string) => {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatSalary = (salary?: {
  min?: number;
  max?: number;
  currency?: string;
}) => {
  if (!salary || (salary.min == null && salary.max == null)) {
    return "Not disclosed";
  }

  const currency = salary.currency || "INR";

  const formatAmount = (amount?: number) =>
    amount == null
      ? null
      : new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 0,
        }).format(amount);

  if (salary.min != null && salary.max != null) {
    return `${currency} ${formatAmount(salary.min)} - ${formatAmount(salary.max)}`;
  }

  return `${currency} ${formatAmount(salary.min ?? salary.max)}`;
};

export default function JobDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const jobId = params.id;

  const {
    data: job,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useJob(jobId);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">
          Loading job details...
        </span>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-xl font-semibold">Unable to load job details</h2>
        <p className="mt-2 text-muted-foreground">
          The job may not exist, or there was a problem fetching its details.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Retry
          </button>

          <button
            onClick={() => router.back()}
            className="rounded-lg border px-4 py-2"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/recruiter/jobs"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Jobs
      </Link>

      {/* Job heading */}
      <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row">
          <div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">
              {job.status}
            </span>

            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {job.title}
            </h1>

            <p className="mt-2 flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4" />
              {job.company}
            </p>
          </div>

          <Link
            href={`/recruiter/jobs/${job._id}/edit`}
            className="inline-flex h-fit items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Edit Job
          </Link>
        </div>

        <div className="mt-8 grid gap-5 border-t pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Location</p>
              <p className="font-medium">{job.location || "Remote"}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <BriefcaseBusiness className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Employment Type</p>
              <p className="font-medium capitalize">
                {job.employmentType?.replace("-", " ")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <GraduationCap className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Experience Level</p>
              <p className="font-medium capitalize">
                {job.experienceLevel || "Not specified"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <IndianRupee className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Salary</p>
              <p className="font-medium">{formatSalary(job.salary)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarDays className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Posted On</p>
              <p className="font-medium">{formatDate(job.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarDays className="mt-1 h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Application Deadline</p>
              <p className="font-medium">
                {formatDate(job.applicationDeadline)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Job description */}
      <section className="mt-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold">Job Description</h2>
        <p className="mt-4 whitespace-pre-line leading-7 text-muted-foreground">
          {job.description}
        </p>
      </section>

      {/* Required skills */}
      <section className="mt-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold">Required Skills</h2>

        {job.skills?.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {job.skills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No skills specified.
          </p>
        )}
      </section>

      {/* Requirements */}
      <section className="mt-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold">Requirements</h2>

        {job.requirements?.length ? (
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
            {job.requirements.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No requirements specified.
          </p>
        )}
      </section>

      {/* Responsibilities */}
      <section className="mt-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold">Responsibilities</h2>

        {job.responsibilities?.length ? (
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
            {job.responsibilities.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No responsibilities specified.
          </p>
        )}
      </section>
    </main>
  );
}
