"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import ApplicationForm from "@/features/applications/components/ApplicationForm";

export default function ApplyForJobPage() {
  const params = useParams<{ id: string }>();

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            href={`/jobs/${params.id}`}
            className="text-sm text-muted-foreground hover:underline"
          >
            ← Back to job details
          </Link>

          <h1 className="mt-5 text-3xl font-bold">
            Apply for this job
          </h1>

          <p className="mt-2 text-muted-foreground">
            Select your resume and provide an optional cover letter.
          </p>
        </div>

        <ApplicationForm jobId={params.id} />
      </div>
    </main>
  );
}