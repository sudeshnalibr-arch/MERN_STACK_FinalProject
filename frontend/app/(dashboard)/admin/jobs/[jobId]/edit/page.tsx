
"use client";

import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BriefcaseBusiness,
} from "lucide-react";

import JobForm from "@/features/jobs/components/JobForm";
import useJob from "@/features/jobs/hooks/useJob";

import type { Job } from "@/features/jobs/job.types";

export default function AdminEditJobPage() {
  const router = useRouter();

  const params = useParams<{ jobId: string }>();
  const jobId = params.jobId;

  const {
    data: job,
    isLoading,
    isError,
    refetch,
  } = useJob(jobId);

  function handleSuccess(_updatedJob: Job) {
    router.push("/admin/jobs");
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 p-6">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-96 max-w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-[500px] animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-8 text-center">
        <BriefcaseBusiness
          size={45}
          className="mx-auto text-muted-foreground"
        />

        <h2 className="text-xl font-semibold text-foreground">
          Unable to load job
        </h2>

        <p className="text-sm text-muted-foreground">
          The requested job could not be found or loaded.
        </p>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => refetch()}
            className="rounded-xl bg-foreground px-5 py-2.5 text-sm font-medium text-background"
          >
            Try again
          </button>

          <Link
            href="/admin/jobs"
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium"
          >
            Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8"
    >
      <div>
        <Link
          href="/admin/jobs"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to jobs
        </Link>

        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Edit Job
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Update the information for{" "}
          <span className="font-semibold text-foreground">
            {job.title}
          </span>
          .
        </p>
      </div>

      <JobForm
        key={job._id}
        initialJob={job}
        onSuccess={handleSuccess}
      />
    </motion.main>
  );
}
