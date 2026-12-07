"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Bell, ChevronDown, UserRound } from "lucide-react";

import Sidebar, { type UserRole } from "@/components/layout/Sidebar";

import ThemeToggle from "@/components/common/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import DashboardHeader from "@/features/dashboard/components/DashboardHeader";
import NotificationBell from "@/features/notifications/components/NotificationBell";
import useLogout from "@/features/auth/hooks/useLogout";

const dashboardRoutes: Record<UserRole, string> = {
  candidate: "/candidate",
  recruiter: "/recruiter",
  interviewer: "/interviewer",
  admin: "/admin",
};

const validRoles: UserRole[] = [
  "candidate",
  "recruiter",
  "interviewer",
  "admin",
];

function isUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && validRoles.includes(role as UserRole);
}

function getRequiredRole(pathname: string): UserRole | null {
  const roleRoutes: Record<string, UserRole> = {
    "/candidate": "candidate",
    "/recruiter": "recruiter",
    "/interviewer": "interviewer",
    "/admin": "admin",
  };

  for (const [route, role] of Object.entries(roleRoutes)) {
    if (pathname === route || pathname.startsWith(`${route}/`)) {
      return role;
    }
  }

  // Shared routes such as /analytics and /settings
  // are not restricted by this dashboard-path check.
  return null;
}

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { user, isAuthenticated, isLoading } = useAuth();
  const { logout, isLoggingOut } = useLogout();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const role = isUserRole(user?.role) ? user.role : null;

  const requiredRole = getRequiredRole(pathname);

  const isAuthorized =
    Boolean(role) && (!requiredRole || role === requiredRole);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user || !role) {
      router.replace("/login");
      return;
    }

    if (requiredRole && role !== requiredRole) {
      router.replace(dashboardRoutes[role]);
    }
  }, [isLoading, isAuthenticated, user, role, requiredRole, router]);

  // const handleSignOut = () => {
  //   logout();
  //   router.replace("/login");
  // };

  const handleSignOut = () => {
    if (!isLoggingOut) {
      logout();
    }
  };

  // Wait until authentication has been checked.
  if (isLoading || !isAuthenticated || !user || !role || !isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-muted border-t-emerald-500" />
          <p className="mt-4 text-sm text-muted-foreground">
            {isLoading ? "Checking your account..." : "Redirecting..."}
          </p>
        </div>
      </div>
    );
  }

  const userName = user.name || "TalentAI User";
  const userEmail = user.email || "";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        role={role}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-navbar sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl p-2 text-foreground transition hover:bg-muted lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>

            <div>
              <p className="text-sm font-semibold text-foreground sm:text-base">
                Welcome back, {userName.split(" ")[0]}!
              </p>

              <p className="hidden text-xs text-muted-foreground sm:block">
                Here's what's happening in your workspace.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />

            {/* <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-5 w-5" />
            </Link> */}
            <NotificationBell />

            <div className="group relative">
              <button
                type="button"
                aria-label="User profile menu"
                className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-muted sm:gap-3 sm:px-2"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  {initials || <UserRound className="h-5 w-5" />}
                </div>

                <div className="hidden text-left sm:block">
                  <p className="max-w-32 truncate text-sm font-semibold">
                    {userName}
                  </p>

                  <p className="text-xs capitalize text-muted-foreground">
                    {role}
                  </p>
                </div>

                <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
              </button>

              <div className="invisible absolute right-0 top-full mt-2 w-64 translate-y-2 rounded-xl border border-border bg-card p-2 opacity-0 shadow-xl transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="border-b border-border px-3 py-3">
                  <p className="truncate text-sm font-semibold">{userName}</p>

                  <p className="truncate text-xs text-muted-foreground">
                    {userEmail}
                  </p>
                </div>

                <Link
                  href="/profile"
                  className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-muted"
                >
                  <UserRound className="h-4 w-4" />
                  My Profile
                </Link>

                {/* <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  Sign Out
                </button> */}

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/30"
                >
                  {isLoggingOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <DashboardHeader role={role} userName={userName} />

          {children}
        </main>

        <footer className="border-t border-border px-6 py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} TalentAI. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
