"use client";

import { useParams } from "next/navigation";

import ApplicationDetails from "@/features/applications/components/ApplicationDetails";

export default function CandidateApplicationDetailsPage() {
  const params = useParams<{ applicationId: string }>();

  return (
    <main className="space-y-6">
      <ApplicationDetails
        applicationId={params.applicationId}
      />
    </main>
  );
}