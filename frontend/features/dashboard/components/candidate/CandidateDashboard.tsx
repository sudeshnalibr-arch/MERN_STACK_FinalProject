
// "use client";

// import { motion } from "framer-motion";
// import { RefreshCw, BriefcaseBusiness } from "lucide-react";

// import { useDashboardAnalytics } from "../../hooks/useDashboardAnalytics";

// import DashboardStats from "../DashboardStats";
// import ApplicationProgress from "./ApplicationProgress";
// import UpcomingInterviews from "./UpcomingInterviews";
// import RecommendedJobs from "./RecommendedJobs";

// export default function CandidateDashboard() {
//   const {
//     data,
//     isPending,
//     isError,
//     error,
//     refetch,
//     isFetching,
//   } = useDashboardAnalytics("candidate");

//   // Loading state
//   if (isPending) {
//     return (
//       <div className="space-y-6 animate-pulse">
//         <div className="h-32 rounded-2xl bg-muted" />

//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
//           {Array.from({ length: 5 }).map((_, index) => (
//             <div
//               key={index}
//               className="h-32 rounded-xl bg-muted"
//             />
//           ))}
//         </div>

//         <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
//           <div className="h-80 rounded-xl bg-muted" />
//           <div className="h-80 rounded-xl bg-muted" />
//         </div>

//         <div className="h-64 rounded-xl bg-muted" />
//       </div>
//     );
//   }

//   // Error state
//   if (isError || !data?.dashboard) {
//     return (
//       <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
//         <div className="mb-4 rounded-full bg-muted p-4">
//           <RefreshCw className="h-7 w-7 text-muted-foreground" />
//         </div>

//         <h2 className="text-lg font-semibold text-card-foreground">
//           Unable to load your dashboard
//         </h2>

//         <p className="mt-2 max-w-md text-sm text-muted-foreground">
//           {error instanceof Error
//             ? error.message
//             : "Something went wrong while loading your dashboard."}
//         </p>

//         <button
//           type="button"
//           onClick={() => refetch()}
//           disabled={isFetching}
//           className="btn-primary mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           <RefreshCw
//             className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
//           />
//           {isFetching ? "Retrying..." : "Try Again"}
//         </button>
//       </div>
//     );
//   }

//   const dashboard = data.dashboard;

//   const totalApplications =
//     Number(
//       dashboard.stats.find(
//         (stat) => stat.label === "Total Applications"
//       )?.value ?? 0
//     );

//   return (
//     <div className="space-y-8">
//       {/* Welcome section */}
//       <motion.section
//         initial={{ opacity: 0, y: 15 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.4 }}
//         className="ai-banner relative overflow-hidden rounded-2xl p-6 sm:p-8"
//       >
//         <div className="relative z-10 max-w-2xl">
//           <div className="mb-3 flex items-center gap-2 text-sm font-medium">
//             <BriefcaseBusiness className="h-5 w-5" />
//             <span>Candidate Dashboard</span>
//           </div>

//           <h1 className="text-2xl font-bold sm:text-3xl">
//             Welcome back!
//           </h1>

//           <p className="mt-3 text-sm leading-6 opacity-80 sm:text-base">
//             Track your job applications, prepare for upcoming
//             interviews, and discover new career opportunities
//             with TalentAI.
//           </p>
//         </div>
//       </motion.section>

//       {/* Candidate statistics */}
//       <section>
//         <div className="mb-4">
//           <h2 className="text-lg font-semibold text-card-foreground">
//             Your Overview
//           </h2>

//           <p className="mt-1 text-sm text-muted-foreground">
//             A quick overview of your job search progress.
//           </p>
//         </div>

//         <DashboardStats stats={dashboard.stats} />
//       </section>

//       {/* Application progress and upcoming interviews */}
//       <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
//         <ApplicationProgress
//           applicationsByStatus={
//             dashboard.applicationsByStatus || []
//           }
//           totalApplications={totalApplications}
//         />

//         <UpcomingInterviews
//           interviews={dashboard.upcomingInterviewList || []}
//         />
//       </section>

//       {/* Recommended jobs */}
//       <section>
//         <RecommendedJobs jobs={[]} />
//       </section>
//     </div>
//   );
// }



"use client";

import { motion } from "framer-motion";
import {
  RefreshCw,
  BriefcaseBusiness,
  ClipboardCheck,
  Clock3,
  Award,
} from "lucide-react";

import { useDashboardAnalytics } from "../../hooks/useDashboardAnalytics";

import DashboardStats from "../DashboardStats";
import ApplicationProgress from "./ApplicationProgress";
import UpcomingInterviews from "./UpcomingInterviews";
import RecommendedJobs from "./RecommendedJobs";

export default function CandidateDashboard() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardAnalytics("candidate");

  if (isPending) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-muted" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-32 rounded-xl bg-muted"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-xl bg-muted" />
          <div className="h-80 rounded-xl bg-muted" />
        </div>

        <div className="h-64 rounded-xl bg-muted" />
      </div>
    );
  }

  if (isError || !data?.dashboard) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <RefreshCw className="h-7 w-7 text-muted-foreground" />
        </div>

        <h2 className="text-lg font-semibold text-foreground">
          Unable to load your dashboard
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Something went wrong while loading your dashboard."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          {isFetching ? "Retrying..." : "Try Again"}
        </button>
      </div>
    );
  }

  const dashboard = data.dashboard;

  const totalApplications = Number(
    dashboard.stats.find(
      (stat) => stat.label === "Total Applications"
    )?.value ?? 0
  );

  const assessmentAttempts =
    dashboard.recentAssessmentAttempts || [];

  const getAssessmentTitle = (
    assessment: (typeof assessmentAttempts)[number]["assessmentId"]
  ) => {
    if (assessment && typeof assessment === "object") {
      return assessment.title || "Untitled Assessment";
    }

    return "Assessment";
  };

  const formatDate = (date?: string | Date | null) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "evaluated":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";

      case "submitted":
        return "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";

      case "in-progress":
        return "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300";

      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8"
      >
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <BriefcaseBusiness className="h-5 w-5" />
            <span>Candidate Dashboard</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Welcome back!
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Track your job applications, prepare for upcoming
            interviews, and discover new career opportunities
            with TalentAI.
          </p>
        </div>
      </motion.section>

      {/* Candidate statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Your Overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            A quick overview of your job search and assessment progress.
          </p>
        </div>

        <DashboardStats stats={dashboard.stats} />
      </section>

      {/* Application progress and upcoming interviews */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ApplicationProgress
          applicationsByStatus={
            dashboard.applicationsByStatus || []
          }
          totalApplications={totalApplications}
        />

        <UpcomingInterviews
          interviews={dashboard.upcomingInterviewList || []}
        />
      </section>

      {/* Recent assessment attempts */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="rounded-xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <ClipboardCheck className="h-5 w-5 text-primary" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Recent Assessment Attempts
            </h2>

            <p className="text-sm text-muted-foreground">
              Review your latest assessment activity and scores.
            </p>
          </div>
        </div>

        {assessmentAttempts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center">
            <ClipboardCheck className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

            <p className="font-medium text-foreground">
              No assessment attempts yet
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              Your recent assessment activity will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {assessmentAttempts.map((attempt, index) => (
              <motion.div
                key={attempt._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.06,
                }}
                className="flex flex-col gap-4 rounded-lg border border-border p-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-foreground">
                    {getAssessmentTitle(attempt.assessmentId)}
                  </h3>

                  {attempt.assessmentId &&
                    typeof attempt.assessmentId === "object" && (
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {attempt.assessmentId.category && (
                          <span className="capitalize">
                            {attempt.assessmentId.category}
                          </span>
                        )}

                        {attempt.assessmentId.difficulty && (
                          <span className="capitalize">
                            • {attempt.assessmentId.difficulty}
                          </span>
                        )}
                      </div>
                    )}

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock3 className="h-3.5 w-3.5" />
                    <span>
                      Attempted on {formatDate(attempt.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                      attempt.status
                    )}`}
                  >
                    {attempt.status.replace("-", " ")}
                  </span>

                  {attempt.status === "evaluated" &&
                    typeof attempt.percentage === "number" && (
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Award className="h-4 w-4 text-primary" />
                        {attempt.percentage}%
                      </div>
                    )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Recommended jobs */}
      <section>
        <RecommendedJobs jobs={[]} />
      </section>
    </div>
  );
}
