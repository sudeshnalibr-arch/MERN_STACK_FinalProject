
"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios";
import RoleAccess from "@/features/dashboard/components/RoleAccess";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Shield,
  CalendarDays,
  Phone,
} from "lucide-react";

interface UserDetails {
  _id: string;
  name?: string;
  email: string;
  role: string;
  isActive: boolean;
  phone?: string;
  createdAt?: string;
  updatedAt?: string;
}

function UserDetailsContent() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();

  const userId = params.userId;

  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: async () => {
      const response = await axiosInstance.get(`/users/${userId}`);
      return response.data.data as UserDetails;
    },
    enabled: Boolean(userId),
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading user details...
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="text-lg font-semibold">Unable to load user</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "User not found."}
        </p>

        <button
          onClick={() => router.push("/users")}
          className="mt-5 rounded-lg bg-primary px-4 py-2 text-primary-foreground"
        >
          Back to users
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="rounded-lg border border-border p-2 hover:bg-muted"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>

        <div>
          <h1 className="text-2xl font-bold">User Details</h1>
          <p className="text-sm text-muted-foreground">
            View user account information
          </p>
        </div>
      </div>

      {/* User profile */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound size={30} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              {user.name || "Unnamed User"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <DetailItem
            icon={<Mail size={18} />}
            label="Email Address"
            value={user.email}
          />

          <DetailItem
            icon={<Shield size={18} />}
            label="Role"
            value={user.role}
          />

          <DetailItem
            icon={<Phone size={18} />}
            label="Phone"
            value={user.phone || "Not provided"}
          />

          <DetailItem
            icon={<CalendarDays size={18} />}
            label="Joined On"
            value={
              user.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "Not available"
            }
          />
        </div>
      </div>

      {/* Account status */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="font-semibold">Account Status</h3>

        <div className="mt-3">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
              user.isActive
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {user.isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 text-primary">{icon}</div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium break-all">{value}</p>
      </div>
    </div>
  );
}

export default function UserDetailsPage() {
  return (
    <RoleAccess allowedRoles={["admin"]}>
      <UserDetailsContent />
    </RoleAccess>
  );
}
