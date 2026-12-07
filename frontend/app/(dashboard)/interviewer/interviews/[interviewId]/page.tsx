
"use client";

import { useParams } from "next/navigation";
import Link from "next/link";

import InterviewDetails from "@/features/interviews/components/InterviewDetails";

export default function InterviewerInterviewDetailsPage() {
  const params = useParams<{ interviewId: string }>();
  const id = params.interviewId;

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
          href="/interviewer/interviews"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to my interviews
        </Link>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Interview Details
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Review the interview schedule and candidate information, then update
          the interview status when appropriate.
        </p>
      </div>

      <InterviewDetails id={id} />
    </main>
  );
}
