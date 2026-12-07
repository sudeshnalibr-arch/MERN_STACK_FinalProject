
"use client";

import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import RoleAccess from "@/features/dashboard/components/RoleAccess";

type UserRole =
  | "candidate"
  | "recruiter"
  | "interviewer"
  | "admin";

interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

interface UsersResponse {
  success: boolean;
  message: string;
  data: User[];
  pagination: unknown;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

// Fetch all users from backend
const fetchUsers = async (): Promise<UsersResponse> => {
  const response = await fetch(`${API_URL}/users`, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch users");
  }

  return result;
};

// Update user role
const updateUserRole = async ({
  userId,
  role,
}: {
  userId: string;
  role: UserRole;
}) => {
  const response = await fetch(
    `${API_URL}/users/${userId}/role`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update role");
  }

  return result;
};

export default function UsersPage() {
  const [search, setSearch] = useState("");

  const queryClient = useQueryClient();

  // Fetch users
  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const users = data?.data ?? [];

  // Update role mutation
  const roleMutation = useMutation({
    mutationFn: updateUserRole,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });
    },
  });

  // Search filtering
  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase();

    return (
      user.name.toLowerCase().includes(searchValue) ||
      user.email.toLowerCase().includes(searchValue) ||
      user.role.toLowerCase().includes(searchValue)
    );
  });

  const handleRoleChange = (
    userId: string,
    role: UserRole
  ) => {
    roleMutation.mutate({ userId, role });
  };

  return (
    <RoleAccess allowedRoles={["admin"]}>
      <div className="space-y-6">

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold">
            User Management
          </h1>

          <p className="text-sm text-muted-foreground">
            View registered users and manage platform roles.
          </p>
        </div>

        {/* User statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              "candidate",
              "recruiter",
              "interviewer",
              "admin",
            ] as UserRole[]
          ).map((role) => (
            <div
              key={role}
              className="rounded-xl border border-border bg-card p-5"
            >
              <p className="text-sm capitalize text-muted-foreground">
                {role}s
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                {users.filter((user) => user.role === role).length}
              </h2>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="rounded-xl border border-border bg-card p-4">
          <input
            type="text"
            placeholder="Search by name, email or role..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Role update error */}
        {roleMutation.isError && (
          <p className="text-sm text-red-500">
            {roleMutation.error.message}
          </p>
        )}

        {/* Users table */}
        <div className="overflow-x-auto rounded-xl border border-border bg-card">

          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              Loading users...
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-red-500">
              {error instanceof Error
                ? error.message
                : "Unable to load users"}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-4 text-left">Name</th>
                  <th className="p-4 text-left">Email</th>
                  <th className="p-4 text-left">Current Role</th>
                  <th className="p-4 text-left">Assign Role</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-t border-border"
                    >
                      <td className="p-4 font-medium">
                        {user.name}
                      </td>

                      <td className="p-4">
                        {user.email}
                      </td>

                      <td className="p-4 capitalize">
                        {user.role}
                      </td>

                      <td className="p-4">
                        <select
                          value={user.role}
                          disabled={roleMutation.isPending}
                          onChange={(event) =>
                            handleRoleChange(
                              user._id,
                              event.target.value as UserRole
                            )
                          }
                          className="rounded-md border border-border bg-background p-2 disabled:opacity-50"
                        >
                          <option value="candidate">
                            Candidate
                          </option>

                          <option value="recruiter">
                            Recruiter
                          </option>

                          <option value="interviewer">
                            Interviewer
                          </option>

                          <option value="admin">
                            Admin
                          </option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-8 text-center text-muted-foreground"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          Showing {filteredUsers.length} users
        </p>

      </div>
    </RoleAccess>
  );
}
