
"use client";

import { useRouter } from "next/navigation";

import JobForm from "@/features/jobs/components/JobForm";

export default function CreateJobPage() {
  const router = useRouter();

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold">Create a job</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Publish a new opportunity for candidates.
        </p>
      </div>

      <JobForm
        onSuccess={() => router.push("/recruiter/jobs")}
      />
    </main>
  );
}
