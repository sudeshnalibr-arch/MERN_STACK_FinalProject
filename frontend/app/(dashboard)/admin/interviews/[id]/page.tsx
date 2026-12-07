
"use client";

import { useParams } from "next/navigation";

import InterviewDetails from "@/features/interviews/components/InterviewDetails";

export default function AdminInterviewDetailsPage() {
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
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Interview Details
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          View interview information, candidate details, interviewer details,
          and the official message.
        </p>
      </div>

      <InterviewDetails id={id} />
    </main>
  );
}
