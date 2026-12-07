
// "use client"

// import { useParams } from "next/navigation";
// import AssessmentManagementDetails from "@/features/assessments/components/AssessmentManagementDetails";


// export default function RecruiterAssessmentDetailsPage() {
//   const params = useParams<{ sessionId: string }>();

//   return (
//     <AssessmentManagementDetails
//       basePath="/recruiter/assessments"
//       assessmentId={params.sessionId}
//     />
//   );
// }


import AssessmentManagementDetails from "@/features/assessments/components/AssessmentManagementDetails";

export const instant = false;

interface PageProps {
  params: Promise<{
    assessmentId: string;
  }>;
}

export default async function RecruiterAssessmentDetailsPage({
  params,
}: PageProps) {
  const { assessmentId } = await params;

  return (
    <AssessmentManagementDetails
      basePath="/recruiter/assessments"
      assessmentId={assessmentId}
    />
  );
}
