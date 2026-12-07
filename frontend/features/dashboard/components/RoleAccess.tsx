
"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";

interface RoleAccessProps {
  allowedRoles: string[];
  children: ReactNode;
}

export default function RoleAccess({
  allowedRoles,
  children,
}: RoleAccessProps) {
  const {
    role,
    isAuthenticated,
    isLoading,
  } = useAuth();

  // Wait for Redux authentication state
  if (isLoading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Checking permissions...
        </p>
      </div>
    );
  }

  // Check authentication
  if (!isAuthenticated || !role) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="text-xl font-semibold">
          Authentication Required
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Please log in to access this page.
        </p>
      </div>
    );
  }

  // Check role permission
  if (!allowedRoles.includes(role)) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="text-xl font-semibold">
          Access Denied
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to access this page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
