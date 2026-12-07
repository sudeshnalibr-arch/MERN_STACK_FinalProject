
"use client";

import { useParams, useRouter } from "next/navigation";

import JobForm from "@/features/jobs/components/JobForm";
import useJob from "@/features/jobs/hooks/useJob";

export default function EditJobPage() {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();

  const { data: job, isLoading, isError } = useJob(params.jobId);

  if (isLoading) {
    return <p className="p-6">Loading job...</p>;
  }

  if (isError || !job) {
    return <p className="p-6">Unable to load this job.</p>;
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Edit job</h1>

      <JobForm
        initialJob={job}
        onSuccess={() => router.push("/recruiter/jobs")}
      />
    </main>
  );
}
