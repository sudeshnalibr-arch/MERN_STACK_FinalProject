"use client";

import { useParams } from "next/navigation";
import AssessmentManagementDetails from "@/features/assessments/components/AssessmentManagementDetails";

export default function AdminAssessmentDetailsPage() {
  const params = useParams<{ sessionId: string }>();

  return (
    <AssessmentManagementDetails
      basePath="/admin/assessments"
      assessmentId={params.sessionId}
    />
  );
}