export const dashboardKeys = {
  all: ["dashboard"] as const,

  analytics: () => [...dashboardKeys.all, "analytics"] as const,

  role: (role: string) =>
    [...dashboardKeys.analytics(), role] as const,
};