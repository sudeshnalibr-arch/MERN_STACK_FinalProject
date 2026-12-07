export type UserRole =
  | "admin"
  | "recruiter"
  | "interviewer"
  | "candidate";

export const getDashboardRoute = (role: UserRole): string => {
  const dashboardRoutes: Record<UserRole, string> = {
    admin: "/admin",
    recruiter: "/recruiter",
    interviewer: "/interviewer",
    candidate: "/candidate",
  };

  return dashboardRoutes[role];
};