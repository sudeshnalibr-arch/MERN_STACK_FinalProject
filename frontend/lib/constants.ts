
export const APP_NAME = "TalentAI";

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    ME: "/auth/me",
  },

  USERS: {
    BASE: "/users",
    PROFILE: "/users/profile",
  },

  JOBS: {
    BASE: "/jobs",
  },

  INTERVIEWS: {
    BASE: "/interviews",
    MOCK: "/interviews/mock",
  },

  ASSESSMENTS: {
    BASE: "/assessments",
  },

  CHAT: {
    BASE: "/conversations",
    MESSAGES: "/messages",
  },

  NOTIFICATIONS: {
    BASE: "/notifications",
  },
} as const;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",

  DASHBOARD: "/dashboard",
  PROFILE: "/profile",

  JOBS: "/jobs",
  INTERVIEWS: "/interviews",
  ASSESSMENTS: "/assessments",
  MOCK_INTERVIEW: "/mock-interview",
  CHAT: "/chat",
  NOTIFICATIONS: "/notifications",
} as const;

export const USER_ROLES = {
  CANDIDATE: "candidate",
  RECRUITER: "recruiter",
  INTERVIEWER: "interviewer",
  ADMIN: "admin",
} as const;

export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",

  SEND_MESSAGE: "send-message",
  NEW_MESSAGE: "new-message",

  NEW_NOTIFICATION: "new-notification",

  INTERVIEW_UPDATED: "interview-updated",
} as const;
