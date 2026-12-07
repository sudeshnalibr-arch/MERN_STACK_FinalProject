
const ROLES = Object.freeze({
  CANDIDATE: "candidate",
  RECRUITER: "recruiter",
  INTERVIEWER: "interviewer",
  ADMIN: "admin",
});

const ROLE_VALUES = Object.freeze(Object.values(ROLES));

const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.CANDIDATE]: [
    "view_own_profile",
    "update_own_profile",
    "upload_resume",
    "view_jobs",
    "apply_for_jobs",
    "view_own_applications",
    "attend_mock_interviews",
    "attend_assessments",
    "view_own_results",
    "send_messages",
    "view_notifications",
  ],

  [ROLES.RECRUITER]: [
    "view_own_profile",
    "update_own_profile",
    "create_jobs",
    "update_own_jobs",
    "delete_own_jobs",
    "view_applications",
    "update_application_status",
    "schedule_interviews",
    "send_messages",
    "view_notifications",
  ],

  [ROLES.INTERVIEWER]: [
    "view_own_profile",
    "update_own_profile",
    "view_assigned_interviews",
    "conduct_interviews",
    "submit_interview_feedback",
    "send_messages",
    "view_notifications",
  ],

  [ROLES.ADMIN]: [
    "*",
  ],
});

const hasPermission = (role, permission) => {
  const permissions = ROLE_PERMISSIONS[role];

  if (!permissions) {
    return false;
  }

  return permissions.includes("*") || permissions.includes(permission);
};

module.exports = {
  ROLES,
  ROLE_VALUES,
  ROLE_PERMISSIONS,
  hasPermission,
};
