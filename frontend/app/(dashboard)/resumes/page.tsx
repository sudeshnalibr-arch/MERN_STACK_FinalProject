
"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";

import RoleAccess from "@/features/dashboard/components/RoleAccess";

import {
  Search,
  FileText,
  Download,
  Eye,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  User,
  Mail,
  Calendar,
  BriefcaseBusiness,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

// ---------------------------------------------
// Types
// ---------------------------------------------

interface Candidate {
  _id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

interface Resume {
  _id: string;
  userId: Candidate | string;
  title: string;
  fileName: string;
  fileUrl?: string;
  fileType?: string;
  source: "upload" | "builder";
  fileSize?: number;
  skills?: string[];
  parsedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ResumeDetails {
  success: boolean;
  data: Resume;
}

interface ResumeLibraryResponse {
  success: boolean;
  resumes: Resume[];
  pagination: Pagination;
}

// ---------------------------------------------
// Helpers
// ---------------------------------------------

const getCandidateName = (candidate: Candidate | string) => {
  if (typeof candidate === "string") {
    return "Candidate";
  }

  if (candidate.name) {
    return candidate.name;
  }

  const fullName = [candidate.firstName, candidate.lastName]
    .filter(Boolean)
    .join(" ");

  return fullName || "Candidate";
};

const getCandidateEmail = (candidate: Candidate | string) => {
  if (typeof candidate === "string") {
    return "Email unavailable";
  }

  return candidate.email || "Email unavailable";
};

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatFileSize = (size?: number) => {
  if (!size) return "Not available";

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

// ---------------------------------------------
// Component
// ---------------------------------------------

export default function ResumesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);

  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedResume, setSelectedResume] =
    useState<Resume | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  // -------------------------------------------
  // Fetch Resume Library
  // -------------------------------------------

  useEffect(() => {
    let active = true;

    const fetchResumes = async () => {
      try {
        setLoading(true);
        setError("");

        const params: Record<string, string | number> = {
          page,
          limit: 10,
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (source !== "all") {
          params.source = source;
        }

        const response =
          await axiosInstance.get<ResumeLibraryResponse>(
            "/resume-library",
            { params }
          );

        if (!active) return;

        setResumes(response.data.resumes || []);

        setPagination(
          response.data.pagination || {
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 0,
          }
        );
      } catch (err: unknown) {
        if (!active) return;

        const message =
          err instanceof Error
            ? err.message
            : "Unable to fetch resumes.";

        setError(message);
        setResumes([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const timeout = setTimeout(fetchResumes, 300);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [page, search, source]);

  // -------------------------------------------
  // View Resume Details
  // -------------------------------------------

  const handleViewResume = async (resumeId: string) => {
    try {
      setDetailsLoading(true);
      setSelectedResume(null);

      const response =
        await axiosInstance.get<ResumeDetails>(
          `/resume-library/${resumeId}`
        );

      setSelectedResume(response.data.data);
    } catch {
      setError("Unable to load resume details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // -------------------------------------------
  // Download Resume
  // -------------------------------------------

  const handleDownload = (resumeId: string) => {
    const baseURL = axiosInstance.defaults.baseURL || "";

    const downloadUrl =
      `${baseURL}/resume-library/${resumeId}/download`;

    window.open(downloadUrl, "_blank", "noopener,noreferrer");
  };

  // -------------------------------------------
  // Pagination
  // -------------------------------------------

  const handlePrevious = () => {
    setPage((current) => Math.max(current - 1, 1));
  };

  const handleNext = () => {
    setPage((current) =>
      Math.min(current + 1, pagination.totalPages)
    );
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSourceChange = (value: string) => {
    setSource(value);
    setPage(1);
  };

  // -------------------------------------------
  // Statistics
  // -------------------------------------------

  const uploadedCount = resumes.filter(
    (resume) => resume.source === "upload"
  ).length;

  const builderCount = resumes.filter(
    (resume) => resume.source === "builder"
  ).length;

  // -------------------------------------------
  // UI
  // -------------------------------------------

  return (
    <RoleAccess allowedRoles={["recruiter", "admin"]}>
      <div className="space-y-6">

        {/* Page Heading */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Resume Library
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Browse, review and download candidate resumes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setPage(1);
              setSearch("");
              setSource("all");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" />
            Reset Filters
          </button>
        </motion.div>

        {/* Statistics */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Total Resumes
              </p>

              <FileText className="h-5 w-5 text-primary" />
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              {pagination.total}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Resumes available in your library
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Uploaded Resumes
              </p>

              <FileText className="h-5 w-5 text-primary" />
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              {uploadedCount}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              On this page
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Builder Resumes
              </p>

              <FileText className="h-5 w-5 text-primary" />
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              {builderCount}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              On this page
            </p>
          </motion.div>

        </div>

        {/* Resume Library Table */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-xl border border-border bg-card p-5"
        >

          {/* Table Heading and Filters */}

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <h2 className="text-lg font-semibold">
                Candidate Resumes
              </h2>

              <p className="text-sm text-muted-foreground">
                Search and review candidate documents.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              {/* Search */}

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  type="text"
                  placeholder="Search resumes..."
                  value={search}
                  onChange={(e) =>
                    handleSearchChange(e.target.value)
                  }
                  className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-primary sm:w-64"
                />
              </div>

              {/* Source Filter */}

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <select
                  value={source}
                  onChange={(e) =>
                    handleSourceChange(e.target.value)
                  }
                  className="w-full appearance-none rounded-lg border border-border bg-background py-2 pl-9 pr-8 text-sm outline-none transition focus:ring-2 focus:ring-primary sm:w-48"
                >
                  <option value="all">All Sources</option>
                  <option value="upload">Uploaded</option>
                  <option value="builder">Resume Builder</option>
                </select>
              </div>

            </div>
          </div>

          {/* Error Message */}

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Table */}

          <div className="mt-6 overflow-x-auto">

            <table className="w-full min-w-[750px] text-sm">

              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left font-semibold">
                    Candidate
                  </th>

                  <th className="p-3 text-left font-semibold">
                    Resume
                  </th>

                  <th className="p-3 text-left font-semibold">
                    Source
                  </th>

                  <th className="p-3 text-left font-semibold">
                    Created Date
                  </th>

                  <th className="p-3 text-left font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">

                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <Loader2 className="mx-auto h-7 w-7 animate-spin text-primary" />

                      <p className="mt-3 text-sm text-muted-foreground">
                        Loading resumes...
                      </p>
                    </td>
                  </tr>
                ) : resumes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <FileText className="mx-auto h-9 w-9 text-muted-foreground" />

                      <p className="mt-3 font-medium">
                        No resumes found
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  resumes.map((resume, index) => {
                    const candidate = resume.userId;

                    return (
                      <motion.tr
                        key={resume._id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: index * 0.04,
                        }}
                        className="transition hover:bg-muted/40"
                      >
                        {/* Candidate */}

                        <td className="p-3">
                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                              <User className="h-4 w-4" />
                            </div>

                            <div>
                              <p className="font-medium">
                                {getCandidateName(candidate)}
                              </p>

                              <p className="text-xs text-muted-foreground">
                                {getCandidateEmail(candidate)}
                              </p>
                            </div>

                          </div>
                        </td>

                        {/* Resume */}

                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 shrink-0 text-primary" />

                            <span className="max-w-[180px] truncate font-medium">
                              {resume.title || resume.fileName}
                            </span>
                          </div>

                          <p className="mt-1 pl-6 text-xs text-muted-foreground">
                            {resume.fileType?.toUpperCase() || "PDF"}
                          </p>
                        </td>

                        {/* Source */}

                        <td className="p-3">
                          <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium capitalize text-primary">
                            {resume.source === "builder"
                              ? "Resume Builder"
                              : "Uploaded"}
                          </span>
                        </td>

                        {/* Date */}

                        <td className="p-3 text-muted-foreground">
                          {formatDate(resume.createdAt)}
                        </td>

                        {/* Actions */}

                        <td className="p-3">
                          <div className="flex items-center gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                handleViewResume(resume._id)
                              }
                              title="View resume details"
                              className="rounded-lg border border-border p-2 transition hover:bg-primary/10 hover:text-primary"
                            >
                              <Eye className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDownload(resume._id)
                              }
                              title="Download resume"
                              className="rounded-lg border border-border p-2 transition hover:bg-primary/10 hover:text-primary"
                            >
                              <Download className="h-4 w-4" />
                            </button>

                          </div>
                        </td>

                      </motion.tr>
                    );
                  })
                )}

              </tbody>
            </table>
          </div>

          {/* Pagination */}

          {!loading && pagination.totalPages > 0 && (
            <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-sm text-muted-foreground">
                Showing page {pagination.page} of{" "}
                {pagination.totalPages} ({pagination.total} resumes)
              </p>

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={page >= pagination.totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>

              </div>
            </div>
          )}

        </motion.div>

        {/* Resume Details Modal */}

        <AnimatePresence>
          {(selectedResume || detailsLoading) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
              onClick={() => {
                setSelectedResume(null);
                setDetailsLoading(false);
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-xl"
              >

                {/* Modal Header */}

                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">
                      Resume Details
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Candidate resume information
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedResume(null)}
                    className="rounded-lg p-2 transition hover:bg-muted"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {detailsLoading ? (
                  <div className="py-12 text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />

                    <p className="mt-3 text-sm text-muted-foreground">
                      Loading resume details...
                    </p>
                  </div>
                ) : selectedResume ? (
                  <div className="mt-6 space-y-5">

                    {/* Candidate Information */}

                    <div className="rounded-lg border border-border p-4">
                      <div className="flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />

                        <h3 className="font-semibold">
                          Candidate Information
                        </h3>
                      </div>

                      <div className="mt-4 space-y-3 text-sm">

                        <div className="flex items-center gap-3">
                          <User className="h-4 w-4 text-muted-foreground" />

                          <span>
                            {getCandidateName(selectedResume.userId)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <Mail className="h-4 w-4 text-muted-foreground" />

                          <span>
                            {getCandidateEmail(selectedResume.userId)}
                          </span>
                        </div>

                      </div>
                    </div>

                    {/* Resume Information */}

                    <div className="rounded-lg border border-border p-4">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />

                        <h3 className="font-semibold">
                          Resume Information
                        </h3>
                      </div>

                      <div className="mt-4 grid gap-4 sm:grid-cols-2">

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Resume Title
                          </p>

                          <p className="mt-1 font-medium">
                            {selectedResume.title}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            File Name
                          </p>

                          <p className="mt-1 break-all font-medium">
                            {selectedResume.fileName}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Source
                          </p>

                          <p className="mt-1 font-medium capitalize">
                            {selectedResume.source === "builder"
                              ? "Resume Builder"
                              : "Uploaded"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            File Type
                          </p>

                          <p className="mt-1 font-medium uppercase">
                            {selectedResume.fileType || "PDF"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            File Size
                          </p>

                          <p className="mt-1 font-medium">
                            {formatFileSize(selectedResume.fileSize)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Created Date
                          </p>

                          <p className="mt-1 font-medium">
                            {formatDate(selectedResume.createdAt)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Analysis Status
                          </p>

                          <p className="mt-1 font-medium">
                            {selectedResume.parsedAt
                              ? "Processed"
                              : "Pending"}
                          </p>
                        </div>

                      </div>
                    </div>

                    {/* Skills */}

                    {selectedResume.skills &&
                      selectedResume.skills.length > 0 && (
                        <div className="rounded-lg border border-border p-4">
                          <div className="flex items-center gap-2">
                            <BriefcaseBusiness className="h-5 w-5 text-primary" />

                            <h3 className="font-semibold">
                              Skills
                            </h3>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {selectedResume.skills.map((skill, index) => (
                              <span
                                key={`${skill}-${index}`}
                                className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Actions */}

                    <div className="flex justify-end gap-3 border-t border-border pt-4">

                      <button
                        type="button"
                        onClick={() => setSelectedResume(null)}
                        className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted"
                      >
                        Close
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDownload(selectedResume._id)
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                      >
                        <Download className="h-4 w-4" />
                        Download Resume
                      </button>

                    </div>

                  </div>
                ) : null}

              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </RoleAccess>
  );
}
