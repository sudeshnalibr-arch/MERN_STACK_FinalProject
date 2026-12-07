
import type { UserRole } from "@/components/layout/Sidebar";

interface DashboardHeaderProps {
  role: UserRole;
  userName?: string;
}

const dashboardContent: Record<
  UserRole,
  {
    title: string;
    description: string;
  }
> = {
  candidate: {
    title: "Candidate Dashboard",
    description:
      "Track your applications, manage your resume, prepare for interviews, and monitor your progress.",
  },
  recruiter: {
    title: "Recruiter Dashboard",
    description:
      "Manage job openings, review applications, evaluate candidates, and monitor your hiring activities.",
  },
  interviewer: {
    title: "Interviewer Dashboard",
    description:
      "Manage assigned interviews, evaluate candidates, and submit interview feedback.",
  },
  admin: {
    title: "Admin Dashboard",
    description:
      "Manage platform users, monitor recruitment activities, and oversee platform performance.",
  },
};

export default function DashboardHeader({
  role,
  userName,
}: DashboardHeaderProps) {
  const content = dashboardContent[role];

  return (
    <div className="mb-8 space-y-2">
      <div>
        <p className="text-sm font-medium capitalize text-emerald-600">
          {role} workspace
        </p>

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {content.title}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {content.description}
        </p>

        {userName && (
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome, {userName}.
          </p>
        )}
      </div>
    </div>
  );
}
