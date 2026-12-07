
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Trash2, Users, ChevronLeft, ChevronRight } from "lucide-react";

import useUsers from "../hooks/useUsers";
import useDeleteUser from "../hooks/useDeleteUser";
import type { UserFilters, UserRole } from "../users.types";

export default function UserTable() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserFilters["role"]>("all");
  const [page, setPage] = useState(1);

  const filters: UserFilters = {
    search,
    role,
    page,
    limit: 10,
  };

  const { data, isLoading, isError } = useUsers(filters);
  const deleteMutation = useDeleteUser();

  const handleDelete = (userId: string, userName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${userName}?`
    );

    if (confirmed) {
      deleteMutation.mutate(userId);
    }
  };

  const roleClass = (userRole: UserRole) => {
    const styles: Record<UserRole, string> = {
      admin: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
      recruiter: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
      interviewer: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
      candidate: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    };

    return styles[userRole];
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6 dark:bg-slate-900"
    >
      {/* Heading */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />

            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              User Management
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            View and manage registered users.
          </p>
        </div>

        <span className="rounded-full bg-[#DDF7EE] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:bg-emerald-950 dark:text-emerald-300">
          {data?.total ?? 0} Users
        </span>
      </div>

      {/* Search and role filter */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search users by name or email..."
            className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value as UserFilters["role"]);
            setPage(1);
          }}
          className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-emerald-500"
        >
          <option value="all">All Roles</option>
          <option value="candidate">Candidate</option>
          <option value="recruiter">Recruiter</option>
          <option value="interviewer">Interviewer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* Mutation error */}
      {deleteMutation.isError && (
        <p role="alert" className="mb-4 text-sm text-red-500">
          {deleteMutation.error.message || "Unable to delete user."}
        </p>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="py-8 text-center text-sm text-red-500">
          Unable to load users. Please try again.
        </p>
      )}

      {/* Table */}
      {!isLoading && !isError && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-3 py-4 font-semibold">User</th>
                  <th className="px-3 py-4 font-semibold">Role</th>
                  <th className="px-3 py-4 font-semibold">Status</th>
                  <th className="px-3 py-4 font-semibold">Joined</th>
                  <th className="px-3 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {data?.users.map((user, index) => (
                  <motion.tr
                    key={user._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="border-b border-border last:border-0 hover:bg-[#F8F9E9] dark:hover:bg-slate-800/60"
                  >
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DDF7EE] text-sm font-semibold text-slate-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            user.name.charAt(0).toUpperCase()
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {user.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${roleClass(user.role)}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={
                          user.isActive
                            ? "text-xs font-medium text-emerald-600 dark:text-emerald-400"
                            : "text-xs font-medium text-red-500"
                        }
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-xs text-muted-foreground">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-3 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(user._id, user.name)}
                        disabled={deleteMutation.isPending}
                        aria-label={`Delete ${user.name}`}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}

                {data?.users.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-sm text-muted-foreground"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              Page {data?.page ?? page} of {data?.totalPages ?? 1}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-border p-2 text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= (data?.totalPages ?? 1)}
                className="rounded-lg border border-border p-2 text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </motion.section>
  );
}
