
"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Users,
  UserCheck,
  Mail,
  Phone,
  Eye,
  CalendarDays,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

import Link from "next/link";
import RoleAccess from "@/features/dashboard/components/RoleAccess";

// ------------------------------------
// Candidate Type
// ------------------------------------

type Candidate = {
  _id: string;
  name: string;
  email: string;
  role: "candidate";
  profileImage?: string | null;
  phone?: string | null;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt?: string;
};

interface CandidatesResponse {
  success: boolean;
  message: string;
  data: Candidate[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ------------------------------------
// API Configuration
// ------------------------------------

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

// ------------------------------------
// Fetch Candidates
// ------------------------------------

async function fetchCandidates(): Promise<CandidatesResponse> {
  const response = await fetch(
    `${API_URL}/users/candidates`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to fetch candidates"
    );
  }

  return result;
}

// ------------------------------------
// Animation Variants
// ------------------------------------

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

// ------------------------------------
// Helper Functions
// ------------------------------------

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatDate(date?: string) {
  if (!date) return "--";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "--";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ------------------------------------
// Candidates Page
// ------------------------------------

export default function CandidatesPage() {
  const [search, setSearch] = useState("");

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["candidates"],
    queryFn: fetchCandidates,
  });

  const candidates = data?.data ?? [];

  // ------------------------------------
  // Search Candidates
  // ------------------------------------

  const filteredCandidates = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return candidates;

    return candidates.filter((candidate) => {
      return (
        candidate.name.toLowerCase().includes(searchValue) ||
        candidate.email.toLowerCase().includes(searchValue) ||
        candidate.phone?.toLowerCase().includes(searchValue)
      );
    });
  }, [candidates, search]);

  // ------------------------------------
  // Statistics
  // ------------------------------------

  const totalCandidates =
    data?.pagination?.total ?? candidates.length;

  const activeCandidates = candidates.filter(
    (candidate) => candidate.isActive
  ).length;

  const recentlyRegistered = candidates.filter(
    (candidate) => {
      if (!candidate.createdAt) return false;

      const registeredDate = new Date(
        candidate.createdAt
      );

      if (Number.isNaN(registeredDate.getTime())) {
        return false;
      }

      const daysAgo =
        (Date.now() - registeredDate.getTime()) /
        (1000 * 60 * 60 * 24);

      return daysAgo >= 0 && daysAgo <= 7;
    }
  ).length;

  // ------------------------------------
  // UI
  // ------------------------------------

  return (
    <RoleAccess allowedRoles={["recruiter", "admin"]}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Page Heading */}

        <motion.div variants={itemVariants}>
          <h1 className="text-2xl font-bold tracking-tight">
            Candidates
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Discover and manage candidates registered on TalentAI.
          </p>
        </motion.div>

        {/* Statistics Cards */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {/* Total Candidates */}

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5, scale: 1.01 }}
            className="rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Total Candidates
              </p>

              <Users className="h-5 w-5 text-primary" />
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              {isLoading ? "--" : totalCandidates}
            </h2>
          </motion.div>

          {/* Active Candidates */}

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5, scale: 1.01 }}
            className="rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Active Candidates
              </p>

              <UserCheck className="h-5 w-5 text-green-500" />
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              {isLoading ? "--" : activeCandidates}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              From the currently loaded candidates
            </p>
          </motion.div>

          {/* Recently Registered */}

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5, scale: 1.01 }}
            className="rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Recently Registered
              </p>

              <CalendarDays className="h-5 w-5 text-primary" />
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              {isLoading ? "--" : recentlyRegistered}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Registered in the last 7 days
            </p>
          </motion.div>

        </div>

        {/* Candidate Directory */}

        <motion.div
          variants={itemVariants}
          className="overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          {/* Directory Header */}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-lg font-semibold">
                Candidate Directory
              </h2>

              <p className="text-sm text-muted-foreground">
                Search and review candidate profiles.
              </p>
            </div>

            {/* Search */}

            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <input
                type="text"
                placeholder="Search by name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-primary"
              />
            </div>

          </div>

          {/* Candidate Table */}

          <div className="mt-6 overflow-x-auto">

            {/* Loading */}

            {isLoading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-lg bg-muted"
                  />
                ))}
              </div>
            ) : isError ? (
              /* Error */

              <div className="p-10 text-center text-sm text-red-500">
                {error instanceof Error
                  ? error.message
                  : "Failed to load candidates."}
              </div>
            ) : (
              /* Table */

              <table className="w-full min-w-[850px] text-sm">

                <thead className="bg-muted">
                  <tr>
                    <th className="p-3 text-left">
                      Candidate
                    </th>

                    <th className="p-3 text-left">
                      Contact
                    </th>

                    <th className="p-3 text-left">
                      Account Status
                    </th>

                    <th className="p-3 text-left">
                      Verification
                    </th>

                    <th className="p-3 text-left">
                      Registered
                    </th>

                    <th className="p-3 text-left">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  <AnimatePresence mode="popLayout">
                    {filteredCandidates.map(
                      (candidate) => (
                        <motion.tr
                          key={candidate._id}
                          layout
                          initial={{
                            opacity: 0,
                            y: 10,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          exit={{
                            opacity: 0,
                            x: -10,
                          }}
                          transition={{
                            duration: 0.2,
                          }}
                          className="border-t border-border transition-colors hover:bg-muted/40"
                        >
                          {/* Candidate Profile */}

                          <td className="p-3">
                            <div className="flex items-center gap-3">

                              {candidate.profileImage ? (
                                <img
                                  src={candidate.profileImage}
                                  alt={`${candidate.name}'s profile`}
                                  className="h-10 w-10 rounded-full border border-border object-cover"
                                />
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                  {getInitials(candidate.name)}
                                </div>
                              )}

                              <div>
                                <p className="font-medium">
                                  {candidate.name}
                                </p>

                                <p className="text-xs text-muted-foreground">
                                  Candidate
                                </p>
                              </div>

                            </div>
                          </td>

                          {/* Contact */}

                          <td className="p-3">
                            <div className="space-y-1">

                              <div className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 text-muted-foreground" />

                                <span>
                                  {candidate.email}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="h-3.5 w-3.5" />

                                <span>
                                  {candidate.phone || "Not provided"}
                                </span>
                              </div>

                            </div>
                          </td>

                          {/* Account Status */}

                          <td className="p-3">
                            {candidate.isActive ? (
                              <span className="inline-flex items-center rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-600">
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-600">
                                Inactive
                              </span>
                            )}
                          </td>

                          {/* Email Verification */}

                          <td className="p-3">
                            {candidate.isEmailVerified ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                                <ShieldCheck className="h-4 w-4" />
                                Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                                <ShieldAlert className="h-4 w-4" />
                                Not verified
                              </span>
                            )}
                          </td>

                          {/* Registered Date */}

                          <td className="p-3 text-muted-foreground">
                            {formatDate(candidate.createdAt)}
                          </td>

                          {/* Action */}

                          <td className="p-3">
                            <Link
                              href={`/candidates/${candidate._id}`}
                              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 transition-colors hover:bg-muted"
                            >
                              <Eye className="h-4 w-4" />
                              View
                            </Link>
                          </td>

                        </motion.tr>
                      )
                    )}
                  </AnimatePresence>

                  {/* Empty State */}

                  {filteredCandidates.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-10 text-center text-muted-foreground"
                      >
                        {search
                          ? "No candidates match your search."
                          : "No candidates found."}
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            )}

          </div>

          {/* Footer */}

          {!isLoading && !isError && (
            <motion.p
              key={filteredCandidates.length}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-sm text-muted-foreground"
            >
              Showing {filteredCandidates.length} of{" "}
              {candidates.length} loaded candidates
            </motion.p>
          )}

        </motion.div>
      </motion.div>
    </RoleAccess>
  );
}
