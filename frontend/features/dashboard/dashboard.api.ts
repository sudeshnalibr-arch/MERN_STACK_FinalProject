
import axiosInstance from "@/lib/axios";

import type {
  DashboardRole,
  DashboardResponse,
  BackendDashboardResponse,
  DashboardRecord,
  DashboardStat,
  DashboardActivity,
  DashboardReferenceValue,
  DashboardChartData,
} from "./dashboard.types";

// ============================================
// 1. Convert backend overview into dashboard stats
// ============================================

const getStats = (
  role: DashboardRole,
  overview: Record<string, number>,
): DashboardStat[] => {
  const statConfig: Record<
    DashboardRole,
    { key: string; label: string; description: string }[]
  > = {
    candidate: [
      {
        key: "totalApplications",
        label: "Total Applications",
        description: "Jobs you have applied for",
      },
      {
        key: "totalInterviews",
        label: "Total Interviews",
        description: "Your interview count",
      },
      {
        key: "upcomingInterviews",
        label: "Upcoming Interviews",
        description: "Interviews scheduled ahead",
      },
      {
        key: "completedInterviews",
        label: "Completed Interviews",
        description: "Interviews completed",
      },
    
    ],

    recruiter: [
      {
        key: "totalJobs",
        label: "Total Jobs",
        description: "Jobs created by you",
      },
      {
        key: "totalApplications",
        label: "Total Applications",
        description: "Applications received",
      },
      {
        key: "upcomingInterviews",
        label: "Upcoming Interviews",
        description: "Interviews scheduled ahead",
      },
      {
        key: "completedInterviews",
        label: "Completed Interviews",
        description: "Interviews completed",
      },
      {
        key: "totalAssessments",
        label: "Total Assessments",
        description: "Assessments created by you",
      },
      {
        key: "publishedAssessments",
        label: "Published Assessments",
        description: "Your published assessments",
      },
      {
        key: "totalAssessmentAttempts",
        label: "Assessment Attempts",
        description: "Attempts on your assessments",
      },
      {
        key: "averageAssessmentScore",
        label: "Average Assessment Score",
        description: "Average candidate score on your assessments",
      },
    ],

    interviewer: [
      {
        key: "totalAssignedInterviews",
        label: "Assigned Interviews",
        description: "Total interviews assigned to you",
      },
      {
        key: "upcomingInterviews",
        label: "Upcoming Interviews",
        description: "Interviews scheduled ahead",
      },
      {
        key: "completedInterviews",
        label: "Completed Interviews",
        description: "Interviews completed",
      },
      {
        key: "cancelledInterviews",
        label: "Cancelled Interviews",
        description: "Interviews cancelled",
      },
    ],

    admin: [
      {
        key: "totalUsers",
        label: "Total Users",
        description: "Registered platform users",
      },
      {
        key: "totalJobs",
        label: "Total Jobs",
        description: "Jobs on the platform",
      },
      {
        key: "totalApplications",
        label: "Total Applications",
        description: "Applications submitted",
      },
      {
        key: "totalInterviews",
        label: "Total Interviews",
        description: "Interviews created",
      },
      // {
      //   key: "upcomingInterviews",
      //   label: "Upcoming Interviews",
      //   description: "Interviews scheduled ahead",
      // },
      // {
      //   key: "completedInterviews",
      //   label: "Completed Interviews",
      //   description: "Interviews completed",
      // },
      // {
      //   key: "totalAssessments",
      //   label: "Total Assessments",
      //   description: "Assessments on the platform",
      // },
      // {
      //   key: "publishedAssessments",
      //   label: "Published Assessments",
      //   description: "Assessments available to candidates",
      // },
      // {
      //   key: "unpublishedAssessments",
      //   label: "Unpublished Assessments",
      //   description: "Assessments not yet published",
      // },
      // {
      //   key: "totalAssessmentAttempts",
      //   label: "Assessment Attempts",
      //   description: "All assessment attempts",
      // },
      // {
      //   key: "assessmentInProgressAttempts",
      //   label: "In-progress Attempts",
      //   description: "Attempts currently in progress",
      // },
      // {
      //   key: "assessmentSubmittedAttempts",
      //   label: "Submitted Attempts",
      //   description: "Attempts awaiting evaluation",
      // },
      // {
      //   key: "assessmentEvaluatedAttempts",
      //   label: "Evaluated Attempts",
      //   description: "Attempts that have been evaluated",
      // },
      // {
      //   key: "averageAssessmentScore",
      //   label: "Average Assessment Score",
      //   description: "Average percentage of evaluated attempts",
      // },
      // {
      //   key: "assessmentPassedAttempts",
      //   label: "Passed Attempts",
      //   description: "Evaluated attempts passed",
      // },
      // {
      //   key: "assessmentFailedAttempts",
      //   label: "Failed Attempts",
      //   description: "Evaluated attempts failed",
      // },
      // {
      //   key: "unreadNotifications",
      //   label: "Unread Notifications",
      //   description: "Unread platform notifications",
      // },
    ],
  };

  return statConfig[role].map((item) => ({
    label: item.label,
    value: overview[item.key] ?? 0,
    description: item.description,
  }));
};

// ============================================
// 2. Get a readable name from a populated reference
// ============================================

const getReferenceName = (
  reference?: DashboardReferenceValue,
): string => {
  if (!reference) return "";

  if (typeof reference === "string") return "";

  return reference.name || reference.title || reference.email || "";
};

// ============================================
// 3. Convert a backend record into an activity
// ============================================

const createActivity = (
  record: DashboardRecord,
  type: string,
  title: string,
  description: string,
): DashboardActivity | null => {
  const createdAt = record.createdAt || record.scheduledAt;

  if (!createdAt) return null;

  return {
    _id: record._id,
    type,
    title,
    description,
    createdAt,
  };
};

// ============================================
// 4. Generate recent activities based on user role
// ============================================

const getRecentActivities = (
  role: DashboardRole,
  dashboard: BackendDashboardResponse["data"]["dashboard"],
): DashboardActivity[] => {
  const activities: DashboardActivity[] = [];

  // Application activities
  const addApplications = (records: DashboardRecord[] = []) => {
    records.forEach((record) => {
      const jobTitle = getReferenceName(record.jobId);

      const activity = createActivity(
        record,
        "application",
        "New application",
        [
          jobTitle ? `Job: ${jobTitle}` : "",
          record.status ? `Status: ${record.status}` : "",
        ]
          .filter(Boolean)
          .join(" • "),
      );

      if (activity) {
        activities.push(activity);
      }
    });
  };

  // Interview activities
  const addInterviews = (records: DashboardRecord[] = []) => {
    records.forEach((record) => {
      const jobTitle = getReferenceName(record.jobId);
      const candidateName = getReferenceName(record.candidateId);

      const activity = createActivity(
        record,
        "interview",
        "Interview activity",
        [
          jobTitle ? `Job: ${jobTitle}` : "",
          candidateName ? `Candidate: ${candidateName}` : "",
          record.status ? `Status: ${record.status}` : "",
        ]
          .filter(Boolean)
          .join(" • "),
      );

      if (activity) {
        activities.push(activity);
      }
    });
  };

  // Admin activities
  if (role === "admin") {
    dashboard.recentUsers?.forEach((record) => {
      const activity = createActivity(
        record,
        "user",
        `New user: ${record.name || record.email || "User"}`,
        record.role ? `Role: ${record.role}` : "New user registered",
      );

      if (activity) {
        activities.push(activity);
      }
    });

    dashboard.recentJobs?.forEach((record) => {
      const activity = createActivity(
        record,
        "job",
        `New job: ${record.title || "Job"}`,
        record.status ? `Status: ${record.status}` : "New job created",
      );

      if (activity) {
        activities.push(activity);
      }
    });

    addInterviews(dashboard.recentInterviews);
  }

  // Recruiter and candidate activities
  if (role === "recruiter" || role === "candidate") {
    addApplications(dashboard.recentApplications);
    addInterviews(dashboard.recentInterviews);
  }

  // Interviewer activities
  if (role === "interviewer") {
    addInterviews(dashboard.recentInterviews);
  }

  // Sort activities by latest date and return the latest 10
  return activities
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 10);
};

// ============================================
// 5. Generate chart data
// ============================================

const getChart = (
  dashboard: BackendDashboardResponse["data"]["dashboard"],
): DashboardChartData | undefined => {
  const statuses = dashboard.applicationsByStatus;

  if (!statuses?.length) {
    return undefined;
  }

  return {
    title: "Applications by Status",

    points: statuses.map((item) => ({
      label: item._id || "Other",
      value: item.count,
    })),
  };
};

// ============================================
// 6. Fetch and normalize dashboard analytics
// ============================================

export async function getDashboardAnalytics(
  role: DashboardRole,
): Promise<DashboardResponse> {
  const { data } =
    await axiosInstance.get<BackendDashboardResponse>("/dashboard");

  // Extract the backend response
  const payload = data.data;

  // Verify the authenticated user's role
  if (payload.role !== role) {
    throw new Error("You do not have access to this dashboard.");
  }

  // Extract dashboard information
  const dashboard = payload.dashboard;

  

  // Convert backend data into frontend format
  return {
    dashboard: {
      role,

      stats: getStats(role, dashboard.overview),

      chart: getChart(dashboard),



      recentActivities: getRecentActivities(role, dashboard),

      // Candidate dashboard
      upcomingInterviewList: dashboard.upcomingInterviewList || [],

      applicationsByStatus: dashboard.applicationsByStatus || [],

      recentAssessmentAttempts:
        dashboard.recentAssessmentAttempts || [],

      // Recruiter dashboard
      applicationsPerJob: dashboard.applicationsPerJob || [],

      recentApplications: dashboard.recentApplications || [],

      // Interviewer dashboard
      pendingFeedback: dashboard.pendingFeedback || [],

      submittedFeedback: dashboard.submittedFeedback || [],

      // Admin dashboard
      usersByRole: dashboard.usersByRole || [],

      recentUsers: dashboard.recentUsers || [],

      recentPlatformActivities: dashboard.recentPlatformActivities || [],

      analyticsCharts: dashboard.analyticsCharts ?? [],
    },
  };
}
