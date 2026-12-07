
// "use client";

// import { useParams } from "next/navigation";
// import AssessmentManagementEdit from "@/features/assessments/components/AssessmentManagementEdit";

// export default function RecruiterEditAssessmentPage() {
//   const params = useParams<{ sessionId: string }>();

//   return (
//     <AssessmentManagementEdit
//       basePath="/recruiter/assessments"
//       sessionId={params.sessionId}
//     />
//   );
// }



import AssessmentManagementEdit from "@/features/assessments/components/AssessmentManagementEdit";

export const instant = false;

interface PageProps {
  params: Promise<{
    assessmentId: string;
  }>;
}

export default async function RecruiterAssessmentEditPage({
  params,
}: PageProps) {
  const { assessmentId } = await params;

  return (
    <AssessmentManagementEdit
      basePath="/recruiter/assessments"
      sessionId={assessmentId}
    />
  );
}
