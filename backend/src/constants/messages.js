
const MESSAGES = {
  // General messages
  SUCCESS: "Operation completed successfully",
  SOMETHING_WENT_WRONG: "Something went wrong",
  INTERNAL_SERVER_ERROR: "Internal server error",
  INVALID_REQUEST: "Invalid request",
  RESOURCE_NOT_FOUND: "Requested resource not found",

  // Authentication messages
  REGISTER_SUCCESS: "Registration successful",
  LOGIN_SUCCESS: "Login successful",
  LOGOUT_SUCCESS: "Logout successful",
  INVALID_CREDENTIALS: "Invalid email or password",
  UNAUTHORIZED: "You are not authorized to access this resource",
  TOKEN_MISSING: "Authentication token is missing",
  TOKEN_INVALID: "Invalid or expired token",
  TOKEN_EXPIRED: "Your session has expired",
  PASSWORD_REQUIRED: "Password is required",
  PASSWORD_UPDATED: "Password updated successfully",
  EMAIL_ALREADY_EXISTS: "Email is already registered",
  EMAIL_NOT_VERIFIED: "Please verify your email address",

  // User messages
  USER_CREATED: "User created successfully",
  USER_UPDATED: "User updated successfully",
  USER_DELETED: "User deleted successfully",
  USER_NOT_FOUND: "User not found",
  USERS_FETCHED: "Users retrieved successfully",

  // Candidate messages
  PROFILE_CREATED: "Candidate profile created successfully",
  PROFILE_UPDATED: "Candidate profile updated successfully",
  PROFILE_NOT_FOUND: "Candidate profile not found",

  // Resume messages
  RESUME_UPLOADED: "Resume uploaded successfully",
  RESUME_DELETED: "Resume deleted successfully",
  RESUME_NOT_FOUND: "Resume not found",
  INVALID_RESUME_FORMAT: "Invalid resume file format",

  // Job messages
  JOB_CREATED: "Job created successfully",
  JOB_UPDATED: "Job updated successfully",
  JOB_DELETED: "Job deleted successfully",
  JOB_NOT_FOUND: "Job not found",
  JOBS_FETCHED: "Jobs retrieved successfully",

  // Application messages
  APPLICATION_SUBMITTED: "Application submitted successfully",
  APPLICATION_UPDATED: "Application status updated successfully",
  APPLICATION_WITHDRAWN: "Application withdrawn successfully",
  APPLICATION_NOT_FOUND: "Application not found",
  ALREADY_APPLIED: "You have already applied for this job",

  // Interview messages
  INTERVIEW_CREATED: "Interview scheduled successfully",
  INTERVIEW_UPDATED: "Interview updated successfully",
  INTERVIEW_CANCELLED: "Interview cancelled successfully",
  INTERVIEW_NOT_FOUND: "Interview not found",

  // Mock interview messages
  MOCK_INTERVIEW_STARTED: "Mock interview started successfully",
  MOCK_INTERVIEW_COMPLETED: "Mock interview completed successfully",
  MOCK_INTERVIEW_NOT_FOUND: "Mock interview not found",
  ANSWER_SUBMITTED: "Answer submitted successfully",

  // Assessment messages
  ASSESSMENT_CREATED: "Assessment created successfully",
  ASSESSMENT_UPDATED: "Assessment updated successfully",
  ASSESSMENT_NOT_FOUND: "Assessment not found",
  ASSESSMENT_SUBMITTED: "Assessment submitted successfully",
  ASSESSMENT_EVALUATED: "Assessment evaluated successfully",

  // Feedback messages
  FEEDBACK_SUBMITTED: "Feedback submitted successfully",
  FEEDBACK_NOT_FOUND: "Feedback not found",

  // Chat messages
  MESSAGE_SENT: "Message sent successfully",
  MESSAGE_NOT_FOUND: "Message not found",
  CONVERSATION_NOT_FOUND: "Conversation not found",

  // Notification messages
  NOTIFICATIONS_FETCHED: "Notifications retrieved successfully",
  NOTIFICATION_MARKED_READ: "Notification marked as read",
  NOTIFICATION_NOT_FOUND: "Notification not found",

  // Validation messages
  VALIDATION_ERROR: "Validation failed",
  REQUIRED_FIELDS: "Please provide all required fields",
  INVALID_EMAIL: "Please provide a valid email address",

  // File messages
  FILE_REQUIRED: "Please upload a file",
  FILE_TOO_LARGE: "Uploaded file is too large",
  FILE_UPLOAD_FAILED: "File upload failed",
};

module.exports = MESSAGES;
