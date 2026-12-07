"use client";

import AssessmentManagementPage from "@/features/assessments/components/AssessmentManagementPage";

export default function RecruiterAssessmentsPage() {
  return (
    <AssessmentManagementPage
      basePath="/recruiter/assessments"
      heading="My Assessments"
      description="Create and manage assessments for your recruitment process."
    />
  );
}