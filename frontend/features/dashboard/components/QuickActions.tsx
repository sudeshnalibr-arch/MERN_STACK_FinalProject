import Link from "next/link";

import type { DashboardRole } from "../dashboard.types";

const actions: Record<
  DashboardRole,
  { label: string; href: string }[]
> = {
  candidate: [
    { label: "Browse Jobs", href: "/jobs" },
    { label: "My Applications", href: "/candidate/applications" },
    { label: "AI Mock Interview", href: "/ai-interviews/setup" },
    { label: "My Assessments", href: "/candidate/assessments" },
  ],

  recruiter: [
    { label: "Create Job", href: "/recruiter/jobs/create" },
    { label: "Manage Jobs", href: "/recruiter/jobs" },
    { label: "View Candidates", href: "/recruiter/candidates" },
    { label: "Manage Interviews", href: "/recruiter/interviews" },
  ],

  interviewer: [
    { label: "My Interviews", href: "/interviewer/interviews" },
    { label: "Pending Feedback", href: "/interviewer/feedback" },
    { label: "Conversations", href: "/chat" },
  ],

  admin: [
    { label: "Manage Users", href: "/admin/users" },
    { label: "Manage Jobs", href: "/admin/jobs" },
    { label: "Manage Assessments", href: "/recruiter/assessments" },
    { label: "Platform Reports", href: "/admin/analytics" },
  ],
};

interface QuickActionsProps {
  role: DashboardRole;
}

export default function QuickActions({
  role,
}: QuickActionsProps) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold">Quick Actions</h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {actions[role].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="rounded-lg border p-3 text-sm font-medium transition hover:bg-muted"
          >
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  );
}