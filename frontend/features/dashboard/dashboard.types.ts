// ============================================
// 1. Dashboard roles
// ============================================

export type DashboardRole = "candidate" | "recruiter" | "interviewer" | "admin";

// ============================================
// 2. Common dashboard component types
// ============================================

export interface DashboardStat {
  label: string;
  value: number | string;
  description?: string;
  change?: number;
  trend?: "up" | "down" | "neutral";
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface DashboardChartData {
  title: string;
  points: ChartPoint[];
}

export type DashboardChartType = "bar" | "line" | "pie";

export interface DashboardAnalyticsChart {
  id: string;
  title: string;
  description?: string;
  chartType: DashboardChartType;
  data: Record<string, string | number>[];
  xKey?: string;
  nameKey?: string;
  valueKey?: string;
  series?: {
    dataKey: string;
    label: string;
  }[];
}


export interface DashboardActivity {
  _id: string;
  title: string;
  description: string;
  type: string;
  createdAt: string;
  link?: string;
}

// ============================================
// 3. Backend populated references
// ============================================

export interface DashboardReference {
  _id?: string;
  name?: string;
  email?: string;
  title?: string;
}

export type DashboardReferenceValue = DashboardReference | string | null;

// ============================================
// 4. Common backend records
// ============================================

export interface DashboardRecord {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  title?: string;
  status?: string;
  createdAt?: string;
  scheduledAt?: string;
  completedAt?: string;

  candidateId?: DashboardReferenceValue;
  interviewerId?: DashboardReferenceValue;
  jobId?: DashboardReferenceValue;
  createdBy?: DashboardReferenceValue;
}

// ============================================
// 5. Application and role counts
// ============================================

export interface ApplicationStatusCount {
  _id: string;
  count: number;
}

export interface RoleCount {
  _id: string;
  count: number;
}

// ============================================
// 6. Assessment types
// ============================================

export interface DashboardAssessmentReference {
  _id?: string;
  title?: string;
  category?: string;
  difficulty?: string;
  totalMarks?: number;
}

export type DashboardAssessmentReferenceValue =
  | DashboardAssessmentReference
  | string
  | null;

export type AssessmentAttemptStatus =
  | "in-progress"
  | "submitted"
  | "evaluated"
  | "abandoned";

export interface AssessmentAttemptRecord {
  _id: string;

  assessmentId?: DashboardAssessmentReferenceValue;

  status: AssessmentAttemptStatus;

  totalMarks?: number;
  obtainedMarks?: number;
  percentage?: number;
  passed?: boolean;

  startedAt?: string;
  submittedAt?: string;
  timeTaken?: number;

  createdAt?: string;
  updatedAt?: string;
}

// ============================================
// 7. Candidate dashboard types
// ============================================

export interface CandidateDashboardInterview {
  _id: string;
  title: string;
  interviewType?: string;
  scheduledAt: string;
  duration: number;
  status: string;
  meetingLink?: string;

  candidateId?: DashboardReferenceValue;
  interviewerId?: DashboardReferenceValue;
  jobId?: DashboardReferenceValue;
}

export interface CandidateApplicationStatus {
  _id: string;
  count: number;
}

// ============================================
// 8. Recruiter dashboard types
// ============================================

export interface ApplicationPerJob extends DashboardRecord {
  applicationCount: number;
}

// ============================================
// 9. Normalized frontend dashboard data
// ============================================

export interface DashboardAnalytics {
  role: DashboardRole;
  stats: DashboardStat[];
  chart?: DashboardChartData;
  recentActivities: DashboardActivity[];

  // Role-specific analytics charts
  analyticsCharts?: DashboardAnalyticsChart[];

  // Candidate dashboard
  upcomingInterviewList?: CandidateDashboardInterview[];
  applicationsByStatus?: CandidateApplicationStatus[];
  recentAssessmentAttempts?: AssessmentAttemptRecord[];

  // Recruiter dashboard
  applicationsPerJob?: ApplicationPerJob[];
  recentApplications?: DashboardRecord[];

  // Interviewer dashboard
  pendingFeedback?: DashboardRecord[];
  submittedFeedback?: DashboardRecord[];

  // Admin dashboard
  usersByRole?: RoleCount[];
  recentUsers?: DashboardRecord[];
  recentPlatformActivities?: DashboardActivity[];
}

// ============================================
// 10. Raw backend dashboard information
// ============================================

export interface BackendDashboardDetails {
  overview: Record<string, number>;

  // Admin dashboard
  usersByRole?: RoleCount[];
  recentPlatformActivities?: DashboardActivity[];

  // Common dashboard records
  recentUsers?: DashboardRecord[];
  recentJobs?: DashboardRecord[];
  recentInterviews?: DashboardRecord[];

  analyticsCharts?: DashboardAnalyticsChart[];

  // Candidate dashboard
  upcomingInterviewList?: CandidateDashboardInterview[];
  applicationsByStatus?: ApplicationStatusCount[];
  recentAssessmentAttempts?: AssessmentAttemptRecord[];

  // Recruiter dashboard
  applicationsPerJob?: ApplicationPerJob[];
  recentApplications?: DashboardRecord[];

  // Interviewer dashboard
  pendingFeedback?: DashboardRecord[];
  submittedFeedback?: DashboardRecord[];
}

export interface BackendDashboardPayload {
  role: DashboardRole;
  dashboard: BackendDashboardDetails;
}

export interface BackendDashboardResponse {
  success: boolean;
  message: string;
  data: BackendDashboardPayload;
}

// ============================================
// 11. Normalized API response
// ============================================

export interface DashboardResponse {
  dashboard: DashboardAnalytics;
}
