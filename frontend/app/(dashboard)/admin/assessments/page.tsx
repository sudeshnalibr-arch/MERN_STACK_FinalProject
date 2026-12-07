"use client";

import AssessmentManagementPage from "@/features/assessments/components/AssessmentManagementPage";

export default function AdminAssessmentsPage() {
  return (
    <AssessmentManagementPage
      basePath="/admin/assessments"
      heading="Assessment Management"
      description="Create, publish, manage, and monitor assessments."
    />
  );
}