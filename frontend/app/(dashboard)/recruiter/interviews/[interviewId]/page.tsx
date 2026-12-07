
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import InterviewDetails from "@/features/interviews/components/InterviewDetails";

export default function RecruiterInterviewDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  if (!id) {
    return (
      <p className="p-6 text-center text-muted-foreground">
        Interview ID not found.
      </p>
    );
  }

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <Link
          href="/recruiter/interviews"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to interviews
        </Link>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Interview Details
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          View interview information and manage the official message sent to
          the candidate.
        </p>
      </div>

      <InterviewDetails id={id} />
    </main>
  );
}
