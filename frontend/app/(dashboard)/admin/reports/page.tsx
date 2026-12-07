
import {
  Users,
  BriefcaseBusiness,
  FileText,
  CalendarCheck,
  TrendingUp,
  ClipboardList,
  BarChart3,
  Download,
} from "lucide-react";

const reportCards = [
  {
    title: "Total Users",
    description: "Registered platform users",
    icon: Users,
  },
  {
    title: "Total Jobs",
    description: "Jobs posted on the platform",
    icon: BriefcaseBusiness,
  },
  {
    title: "Applications",
    description: "Applications received",
    icon: FileText,
  },
  {
    title: "Interviews",
    description: "Interviews scheduled",
    icon: CalendarCheck,
  },
];

const reportSections = [
  {
    title: "User Analytics",
    description: "Track candidates, recruiters, and interviewers joining the platform.",
    icon: Users,
  },
  {
    title: "Job Analytics",
    description: "Monitor job postings, active jobs, and closed positions.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Application Analytics",
    description: "Analyze application volume and recruitment progress.",
    icon: ClipboardList,
  },
  {
    title: "Interview Analytics",
    description: "Monitor scheduled, completed, and cancelled interviews.",
    icon: CalendarCheck,
  },
];

function ReportCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-[#E8F7BE] p-3 dark:bg-emerald-950">
          <Icon className="h-5 w-5 text-gray-900 dark:text-emerald-400" />
        </div>

        <span className="text-xs text-muted-foreground">
          All time
        </span>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">{title}</p>

      <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
        —
      </h2>

      <p className="mt-2 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

export default function AdminReportsPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Reports & Analytics
          </h1>

          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Monitor platform performance and recruitment activities.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Export will be available after report APIs are connected"
          className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-gray-200 px-4 py-2.5 text-sm font-medium text-gray-500 dark:bg-slate-800 dark:text-gray-400"
        >
          <Download size={17} />
          Export Reports
        </button>
      </div>

      {/* Overview Cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Platform Overview
          </h2>

          <p className="text-sm text-muted-foreground">
            Overall statistics across TalentAI.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {reportCards.map((card) => (
            <ReportCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* Analytics Overview */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#CEFBD4] p-3 dark:bg-emerald-950">
              <TrendingUp className="h-5 w-5 text-gray-900 dark:text-emerald-400" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Recruitment Trends
              </h2>
              <p className="text-xs text-muted-foreground">
                Applications and hiring activity over time
              </p>
            </div>
          </div>

          <div className="mt-6 flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-[#F8F9E9]/50 dark:border-slate-700 dark:bg-slate-950/40">
            <BarChart3 className="h-10 w-10 text-gray-400" />

            <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              Recruitment trend chart
            </p>

            <p className="mt-1 text-center text-xs text-muted-foreground">
              Connect the reports API to display real analytics.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#BDF7E5] p-3 dark:bg-emerald-950">
              <ClipboardList className="h-5 w-5 text-gray-900 dark:text-emerald-400" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Interview Performance
              </h2>
              <p className="text-xs text-muted-foreground">
                Interview status and completion statistics
              </p>
            </div>
          </div>

          <div className="mt-6 flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-[#F8F9E9]/50 dark:border-slate-700 dark:bg-slate-950/40">
            <BarChart3 className="h-10 w-10 text-gray-400" />

            <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              Interview performance chart
            </p>

            <p className="mt-1 text-center text-xs text-muted-foreground">
              Connect interview statistics to display this chart.
            </p>
          </div>
        </div>
      </section>

      {/* Detailed Reports */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Detailed Reports
          </h2>

          <p className="text-sm text-muted-foreground">
            Explore different areas of platform performance.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {reportSections.map((section) => {
            const Icon = section.icon;

            return (
              <div
                key={section.title}
                className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="rounded-xl bg-[#E8F7BE] p-3 dark:bg-emerald-950">
                  <Icon className="h-5 w-5 text-gray-900 dark:text-emerald-400" />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {section.title}
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {section.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
