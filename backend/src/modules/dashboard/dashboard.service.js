const {
  User,
  Job,
  Application,
  Interview,
  InterviewFeedback,
  Assessment,
  AssessmentAttempt,
  Notification,
} = require("../../models");

// --------------------------------------------------
// Common helper functions
// --------------------------------------------------

const getUpcomingInterviewFilter = (extraFilter = {}) => ({
  ...extraFilter,
  status: { $in: ["scheduled", "confirmed"] },
  scheduledAt: { $gte: new Date() },
});

const getApplicationsByStatus = async (match = {}) => {
  return Application.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $ifNull: ["$status", "unknown"] },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

const getApplicationCountsByJob = async (jobIds) => {
  if (!jobIds.length) return [];

  return Application.aggregate([
    {
      $match: {
        jobId: { $in: jobIds },
      },
    },
    {
      $group: {
        _id: "$jobId",
        applicationCount: { $sum: 1 },
      },
    },
  ]);
};

const getInterviewCountsByStatus = async (match = {}) => {
  return Interview.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $ifNull: ["$status", "unknown"] },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

const getAssessmentAttemptStatusChart = (summary) => [
  { status: "In Progress", count: summary.inProgressAttempts },
  { status: "Submitted", count: summary.submittedAttempts },
  { status: "Evaluated", count: summary.evaluatedAttempts },
  { status: "Abandoned", count: summary.abandonedAttempts },
];

// --------------------------------------------------
// Assessment analytics helper
// --------------------------------------------------

const getAssessmentAttemptSummary = async (match = {}) => {
  const result = await AssessmentAttempt.aggregate([
    {
      $match: match,
    },
    {
      $group: {
        _id: null,

        // totalAttempts: {
        //   $sum: {
        //     $cond: [
        //       { $in: ["$status", ["in-progress", "submitted", "evaluated"]] },
        //       1,
        //       0,
        //     ],
        //   },
        // },

        abandonedAttempts: {
          $sum: {
            $cond: [{ $eq: ["$status", "abandoned"] }, 1, 0],
          },
        },

        // Counts ALL attempts, including abandoned attempts.
        totalAttempts: {
          $sum: 1,
        },

        inProgressAttempts: {
          $sum: {
            $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0],
          },
        },

        submittedAttempts: {
          $sum: {
            $cond: [{ $eq: ["$status", "submitted"] }, 1, 0],
          },
        },

        evaluatedAttempts: {
          $sum: {
            $cond: [{ $eq: ["$status", "evaluated"] }, 1, 0],
          },
        },

        averageScore: {
          $avg: {
            $cond: [{ $eq: ["$status", "evaluated"] }, "$percentage", null],
          },
        },

        passedAttempts: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$status", "evaluated"] },
                  { $eq: ["$passed", true] },
                ],
              },
              1,
              0,
            ],
          },
        },

        failedAttempts: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$status", "evaluated"] },
                  { $eq: ["$passed", false] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const summary = result[0] || {};

  return {
    totalAttempts: summary.totalAttempts || 0,
    inProgressAttempts: summary.inProgressAttempts || 0,
    submittedAttempts: summary.submittedAttempts || 0,
    evaluatedAttempts: summary.evaluatedAttempts || 0,
    averageScore: Number((summary.averageScore || 0).toFixed(1)),
    passedAttempts: summary.passedAttempts || 0,
    failedAttempts: summary.failedAttempts || 0,
    abandonedAttempts: summary.abandonedAttempts || 0,
  };
};

// --------------------------------------------------
// ADMIN DASHBOARD
// --------------------------------------------------

const getAdminDashboard = async () => {
  const now = new Date();

  const [
    totalUsers,
    totalCandidates,
    totalRecruiters,
    totalInterviewers,
    totalAdmins,
    totalJobs,
    totalApplications,
    totalInterviews,
    upcomingInterviews,
    completedInterviews,
    totalAssessments,
    totalAssessmentAttempts,
    unreadNotifications,
    usersByRole,
    applicationsByStatus,
    recentUsers,
    recentJobs,
    recentInterviews,
    publishedAssessments,
    unpublishedAssessments,
    assessmentAttemptSummary,
    interviewsByStatus,
  ] = await Promise.all([
    User.countDocuments(),

    User.countDocuments({ role: "candidate" }),

    User.countDocuments({ role: "recruiter" }),

    User.countDocuments({ role: "interviewer" }),

    User.countDocuments({ role: "admin" }),

    Job.countDocuments(),

    Application.countDocuments(),

    Interview.countDocuments(),

    Interview.countDocuments(getUpcomingInterviewFilter()),

    Interview.countDocuments({ status: "completed" }),

    Assessment.countDocuments(),

    AssessmentAttempt.countDocuments(),

    Notification.countDocuments({ isRead: false }),

    User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),

    getApplicationsByStatus(),

    User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Job.find()
      .select("title company status createdAt createdBy")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Interview.find()
      .select(
        "title status interviewType scheduledAt duration candidateId interviewerId jobId createdAt",
      )
      .populate("candidateId", "name email")
      .populate("interviewerId", "name email")
      .populate("jobId", "title company")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Assessment.countDocuments({ isPublished: true }),

    Assessment.countDocuments({ isPublished: false }),

    getAssessmentAttemptSummary(),

    getInterviewCountsByStatus(),
  ]);

  // Combine recent platform records into one activity feed.
  const recentPlatformActivities = [
    ...recentUsers.map((user) => ({
      _id: user._id,
      type: "user",
      title: "New user registered",
      description: `${user.name || user.email} joined as ${user.role}.`,
      createdAt: user.createdAt,
      link: "/admin/users",
    })),

    ...recentJobs.map((job) => ({
      _id: job._id,
      type: "job",
      title: "Job created",
      description: `${job.title} at ${job.company}.`,
      createdAt: job.createdAt,
      link: "/admin/jobs",
    })),

    ...recentInterviews.map((interview) => ({
      _id: interview._id,
      type: "interview",
      title: "Interview scheduled",
      description: `${interview.title} - ${
        interview.candidateId?.name || "Candidate"
      }`,
      createdAt: interview.createdAt,
      link: "/admin/interviews",
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 10);

  return {
    overview: {
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalInterviewers,
      totalAdmins,
      totalJobs,
      totalApplications,
      totalInterviews,
      upcomingInterviews,
      completedInterviews,
      totalAssessments,
      totalAssessmentAttempts,
      unreadNotifications,
      publishedAssessments,
      unpublishedAssessments,

      assessmentInProgressAttempts: assessmentAttemptSummary.inProgressAttempts,

      assessmentSubmittedAttempts: assessmentAttemptSummary.submittedAttempts,

      assessmentEvaluatedAttempts: assessmentAttemptSummary.evaluatedAttempts,

      averageAssessmentScore: assessmentAttemptSummary.averageScore,

      assessmentPassedAttempts: assessmentAttemptSummary.passedAttempts,

      assessmentFailedAttempts: assessmentAttemptSummary.failedAttempts,
    },

    usersByRole,
    applicationsByStatus,
    recentUsers,
    recentJobs,
    recentInterviews,

    // New admin dataset
    recentPlatformActivities,

    analyticsCharts: [
      {
        id: "users-by-role",
        title: "Users by Role",
        chartType: "pie",
        nameKey: "_id",
        valueKey: "count",
        data: usersByRole,
      },
      {
        id: "applications-by-status",
        title: "Applications by Status",
        chartType: "bar",
        xKey: "_id",
        series: [{ dataKey: "count", label: "Applications" }],
        data: applicationsByStatus,
      },
      {
        id: "interviews-by-status",
        title: "Interviews by Status",
        chartType: "pie",
        nameKey: "_id",
        valueKey: "count",
        data: interviewsByStatus,
      },
      {
        id: "assessment-attempts",
        title: "Assessment Attempts",
        chartType: "bar",
        xKey: "status",
        series: [{ dataKey: "count", label: "Attempts" }],
        data: getAssessmentAttemptStatusChart(assessmentAttemptSummary),
      },
      {
        id: "assessment-results",
        title: "Assessment Results",
        chartType: "pie",
        nameKey: "result",
        valueKey: "count",
        data: [
          {
            result: "Passed",
            count: assessmentAttemptSummary.passedAttempts,
          },
          {
            result: "Failed",
            count: assessmentAttemptSummary.failedAttempts,
          },
        ],
      },
    ],
  };
};

// --------------------------------------------------
// RECRUITER DASHBOARD
// --------------------------------------------------

const getRecruiterDashboard = async (recruiterId) => {
  const now = new Date();

  // Find jobs created by the logged-in recruiter.
  const jobs = await Job.find({ createdBy: recruiterId })
    .select("title company status createdAt applicationDeadline")
    .sort({ createdAt: -1 })
    .lean();

  const jobIds = jobs.map((job) => job._id);

  // Find assessments created by the logged-in recruiter.
  const assessments = await Assessment.find({
    createdBy: recruiterId,
  })
    .select("_id title category difficulty isPublished createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const assessmentIds = assessments.map((assessment) => assessment._id);

  const [
  totalJobs,
  totalApplications,
  upcomingInterviews,
  completedInterviews,
  applicationsByStatus,
  recentApplications,
  recentInterviews,
  applicationCountsByJob,
  totalAssessments,
  publishedAssessments,
  assessmentAttemptSummary,
  interviewsByStatus,
] = await Promise.all([
  Job.countDocuments({ createdBy: recruiterId }),

  Application.countDocuments({
    jobId: { $in: jobIds },
  }),

  Interview.countDocuments(
    getUpcomingInterviewFilter({
      jobId: { $in: jobIds },
    }),
  ),

  Interview.countDocuments({
    jobId: { $in: jobIds },
    status: "completed",
  }),

  getApplicationsByStatus({
    jobId: { $in: jobIds },
  }),

  Application.find({
    jobId: { $in: jobIds },
  })
    .populate("candidateId", "name email")
    .populate("jobId", "title company")
    .sort({ createdAt: -1 })
    .limit(5)
    .lean(),

  // All interviews associated with the recruiter's jobs.
  Interview.find({
    jobId: { $in: jobIds },
  })
    .populate("candidateId", "name email")
    .populate("interviewerId", "name email")
    .populate("jobId", "title company")
    .sort({ scheduledAt: -1 })
    .limit(5)
    .lean(),

  getApplicationCountsByJob(jobIds),

  Assessment.countDocuments({
    createdBy: recruiterId,
  }),

  Assessment.countDocuments({
    createdBy: recruiterId,
    isPublished: true,
  }),

  getAssessmentAttemptSummary({
    assessmentId: { $in: assessmentIds },
  }),

  // All interview statuses for the recruiter's jobs.
  getInterviewCountsByStatus({
    jobId: { $in: jobIds },
  }),
]);

  // Attach application counts to each job.
  const applicationCountMap = new Map(
    applicationCountsByJob.map((item) => [
      item._id.toString(),
      item.applicationCount,
    ]),
  );

  const applicationsPerJob = jobs.map((job) => ({
    ...job,
    applicationCount: applicationCountMap.get(job._id.toString()) || 0,
  }));

  return {
    overview: {
      totalJobs,
      totalApplications,
      upcomingInterviews,
      completedInterviews,
      totalAssessments,
      publishedAssessments,

      totalAssessmentAttempts: assessmentAttemptSummary.totalAttempts,

      averageAssessmentScore: assessmentAttemptSummary.averageScore,
    },

    applicationsByStatus,
    recentApplications,
    recentInterviews,

    // New recruiter datasets
    recentJobs: jobs.slice(0, 5),
    applicationsPerJob: applicationsPerJob.sort(
      (a, b) => b.applicationCount - a.applicationCount,
    ),

    analyticsCharts: [
      {
        id: "applications-by-status",
        title: "Applications by Status",
        chartType: "pie",
        nameKey: "_id",
        valueKey: "count",
        data: applicationsByStatus,
      },
      {
        id: "applications-per-job",
        title: "Applications per Job",
        chartType: "bar",
        xKey: "title",
        series: [{ dataKey: "applicationCount", label: "Applications" }],
        data: applicationsPerJob,
      },
      {
        id: "interviews-by-status",
        title: "Interviews by Status",
        chartType: "bar",
        xKey: "_id",
        series: [{ dataKey: "count", label: "Interviews" }],
        data: interviewsByStatus,
      },
      {
        id: "assessment-attempts",
        title: "Assessment Attempts",
        chartType: "bar",
        xKey: "status",
        series: [{ dataKey: "count", label: "Attempts" }],
        data: getAssessmentAttemptStatusChart(assessmentAttemptSummary),
      },
      {
        id: "assessment-results",
        title: "Assessment Results",
        chartType: "pie",
        nameKey: "result",
        valueKey: "count",
        data: [
          {
            result: "Passed",
            count: assessmentAttemptSummary.passedAttempts,
          },
          {
            result: "Failed",
            count: assessmentAttemptSummary.failedAttempts,
          },
        ],
      },
    ],
  };
};

// --------------------------------------------------
// INTERVIEWER DASHBOARD
// --------------------------------------------------

const getInterviewerDashboard = async (interviewerId) => {
  const [
    totalAssignedInterviews,
    upcomingInterviewsCount,
    completedInterviews,
    cancelledInterviews,
    recentInterviews,
    upcomingInterviewList,
    submittedFeedback,
    completedInterviewList,
    interviewsByStatus,
  ] = await Promise.all([
    Interview.countDocuments({
      interviewerId,
    }),

    Interview.countDocuments(
      getUpcomingInterviewFilter({
        interviewerId,
      }),
    ),

    Interview.countDocuments({
      interviewerId,
      status: "completed",
    }),

    Interview.countDocuments({
      interviewerId,
      status: "cancelled",
    }),

    Interview.find({ interviewerId })
      .populate("candidateId", "name email")
      .populate("jobId", "title company")
      .sort({ scheduledAt: -1 })
      .limit(5)
      .lean(),

    Interview.find(
      getUpcomingInterviewFilter({
        interviewerId,
      }),
    )
      .populate("candidateId", "name email")
      .populate("jobId", "title company")
      .sort({ scheduledAt: 1 })
      .limit(10)
      .lean(),

    InterviewFeedback.find({
      reviewerId: interviewerId,
    })
      .populate("candidateId", "name email")
      .populate({
        path: "interviewId",
        select: "title scheduledAt status jobId",
        populate: {
          path: "jobId",
          select: "title company",
        },
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Completed interviews are checked for missing feedback.
    Interview.find({
      interviewerId,
      status: "completed",
    })
      .populate("candidateId", "name email")
      .populate("jobId", "title company")
      .sort({ completedAt: -1, updatedAt: -1 })
      .lean(),

    getInterviewCountsByStatus({
      interviewerId,
    }),
  ]);

  // Find completed interviews that do not have feedback.
  const completedInterviewIds = completedInterviewList.map(
    (interview) => interview._id,
  );

  const existingFeedback = completedInterviewIds.length
    ? await InterviewFeedback.find({
        interviewId: { $in: completedInterviewIds },
      })
        .select("interviewId")
        .lean()
    : [];

  const feedbackInterviewIds = new Set(
    existingFeedback.map((feedback) => feedback.interviewId.toString()),
  );

  const pendingFeedback = completedInterviewList.filter(
    (interview) => !feedbackInterviewIds.has(interview._id.toString()),
  );

  // Calculate average score from submitted feedback.
  const feedbackSummary = await InterviewFeedback.aggregate([
    {
      $match: {
        reviewerId: interviewerId,
      },
    },
    {
      $group: {
        _id: null,
        averageOverallScore: {
          $avg: "$overallScore",
        },
        totalFeedbackSubmitted: {
          $sum: 1,
        },
      },
    },
  ]);

  const summary = feedbackSummary[0] || {
    averageOverallScore: 0,
    totalFeedbackSubmitted: 0,
  };

  return {
    overview: {
      totalAssignedInterviews,
      upcomingInterviews: upcomingInterviewsCount,
      completedInterviews,
      cancelledInterviews,
      pendingFeedback: pendingFeedback.length,
      totalFeedbackSubmitted: summary.totalFeedbackSubmitted,
      averageOverallScore: Number(
        (summary.averageOverallScore || 0).toFixed(1),
      ),
    },

    recentInterviews,

    // New interviewer datasets
    upcomingInterviewList,
    pendingFeedback,
    submittedFeedback,

    analyticsCharts: [
      {
        id: "interviews-by-status",
        title: "Interview Status Overview",
        chartType: "pie",
        nameKey: "_id",
        valueKey: "count",
        data: interviewsByStatus,
      },
      {
        id: "feedback-status",
        title: "Feedback Overview",
        chartType: "bar",
        xKey: "status",
        series: [{ dataKey: "count", label: "Feedback" }],
        data: [
          {
            status: "Pending",
            count: pendingFeedback.length,
          },
          {
            status: "Submitted",
            count: summary.totalFeedbackSubmitted,
          },
        ],
      },
      {
        id: "feedback-score",
        title: "Average Interview Score",
        chartType: "bar",
        xKey: "metric",
        series: [{ dataKey: "score", label: "Average Score" }],
        data: [
          {
            metric: "Overall Score",
            score: Number((summary.averageOverallScore || 0).toFixed(1)),
          },
        ],
      },
    ],
  };
};

// --------------------------------------------------
// CANDIDATE DASHBOARD
// --------------------------------------------------

const getCandidateDashboard = async (candidateId) => {
  const [
    totalApplications,
    totalInterviews,
    upcomingInterviewsCount,
    completedInterviews,
    unreadNotifications,
    recentApplications,
    recentInterviews,
    applicationsByStatus,
    upcomingInterviewList,
    assessmentAttemptSummary,
    recentAssessmentAttempts,
    interviewsByStatus,
  ] = await Promise.all([
    Application.countDocuments({
      candidateId,
    }),

    Interview.countDocuments({
      candidateId,
    }),

    Interview.countDocuments(
      getUpcomingInterviewFilter({
        candidateId,
      }),
    ),

    Interview.countDocuments({
      candidateId,
      status: "completed",
    }),

    Notification.countDocuments({
      userId: candidateId,
      isRead: false,
    }),

    Application.find({ candidateId })
      .populate("jobId", "title company location employmentType")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Interview.find({ candidateId })
      .populate("interviewerId", "name email")
      .populate("jobId", "title company")
      .sort({ scheduledAt: -1 })
      .limit(5)
      .lean(),

    // Candidate's application status distribution.
    getApplicationsByStatus({
      candidateId,
    }),

    // Upcoming interviews in chronological order.
    Interview.find(
      getUpcomingInterviewFilter({
        candidateId,
      }),
    )
      .populate("interviewerId", "name email")
      .populate("jobId", "title company")
      .sort({ scheduledAt: 1 })
      .limit(10)
      .lean(),

    getAssessmentAttemptSummary({
      userId: candidateId,
    }),

    AssessmentAttempt.find({
      userId: candidateId,
      status: { $in: ["in-progress", "submitted", "evaluated"] },
    })
      .populate("assessmentId", "title category difficulty totalMarks")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    getInterviewCountsByStatus({
      candidateId,
    }),
  ]);

  return {
    overview: {
      totalApplications,
      totalInterviews,
      upcomingInterviews: upcomingInterviewsCount,
      completedInterviews,
      unreadNotifications,

      totalAssessmentAttempts: assessmentAttemptSummary.totalAttempts,

      completedAssessments:
        assessmentAttemptSummary.submittedAttempts +
        assessmentAttemptSummary.evaluatedAttempts,

      evaluatedAssessments: assessmentAttemptSummary.evaluatedAttempts,

      averageAssessmentScore: assessmentAttemptSummary.averageScore,

      passedAssessments: assessmentAttemptSummary.passedAttempts,

      failedAssessments: assessmentAttemptSummary.failedAttempts,
    },

    recentApplications,
    recentInterviews,

    // New candidate datasets
    applicationsByStatus,
    upcomingInterviewList,

    recentAssessmentAttempts,

    analyticsCharts: [
      {
        id: "applications-by-status",
        title: "My Application Progress",
        chartType: "pie",
        nameKey: "_id",
        valueKey: "count",
        data: applicationsByStatus,
      },
      {
        id: "interviews-by-status",
        title: "My Interview Activity",
        chartType: "bar",
        xKey: "_id",
        series: [{ dataKey: "count", label: "Interviews" }],
        data: interviewsByStatus,
      },
      {
        id: "assessment-attempts",
        title: "My Assessment Attempts",
        chartType: "bar",
        xKey: "status",
        series: [{ dataKey: "count", label: "Attempts" }],
        data: getAssessmentAttemptStatusChart(assessmentAttemptSummary),
      },
      {
        id: "assessment-results",
        title: "My Assessment Results",
        chartType: "pie",
        nameKey: "result",
        valueKey: "count",
        data: [
          {
            result: "Passed",
            count: assessmentAttemptSummary.passedAttempts,
          },
          {
            result: "Failed",
            count: assessmentAttemptSummary.failedAttempts,
          },
        ],
      },
    ],
  };
};

// --------------------------------------------------
// MAIN DASHBOARD SERVICE
// --------------------------------------------------

const getDashboard = async (user) => {
  if (!user || !user._id || !user.role) {
    throw new Error("Invalid user information.");
  }

  let dashboard;

  switch (user.role) {
    case "admin":
      dashboard = await getAdminDashboard();
      break;

    case "recruiter":
      dashboard = await getRecruiterDashboard(user._id);
      break;

    case "interviewer":
      dashboard = await getInterviewerDashboard(user._id);
      break;

    case "candidate":
      dashboard = await getCandidateDashboard(user._id);
      break;

    default:
      throw new Error("Unsupported dashboard role.");
  }

  return {
    role: user.role,
    dashboard,
  };
};

module.exports = {
  getDashboard,
};
