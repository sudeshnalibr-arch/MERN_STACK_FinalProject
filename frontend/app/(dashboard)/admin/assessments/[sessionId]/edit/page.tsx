
"use client";

import { useParams } from "next/navigation";
import AssessmentManagementEdit from "@/features/assessments/components/AssessmentManagementEdit";

export default function AdminEditAssessmentPage() {
  const params = useParams<{ sessionId: string }>();

  return (
    <AssessmentManagementEdit
      basePath="/admin/assessments"
      sessionId={params.sessionId}
    />
  );
}
