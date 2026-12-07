"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  ClipboardList,
  Clock3,
  Award,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { useAssessments } from "@/features/assessments/hooks/useAssessments";
import { deleteAssessment } from "@/features/assessments/assessment.api";
import { assessmentKeys } from "@/features/assessments/assessment.keys";
import type {
  Assessment,
  AssessmentCategory,
  AssessmentDifficulty,
  AssessmentFilters,
} from "@/features/assessments/assessment.types";

interface AssessmentManagementPageProps {
  basePath: "/admin/assessments" | "/recruiter/assessments";
  heading: string;
  description: string;
}

const categories: AssessmentCategory[] = [
  "technical",
  "aptitude",
  "coding",
  "communication",
  "general",
];

const difficulties: AssessmentDifficulty[] = ["easy", "medium", "hard"];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDifficultyClass(difficulty: AssessmentDifficulty) {
  switch (difficulty) {
    case "easy":
      return "bg-emerald-50 text-emerald-700";
    case "medium":
      return "bg-amber-50 text-amber-700";
    case "hard":
      return "bg-rose-50 text-rose-700";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function AssessmentManagementPage({
  basePath,
  heading,
  description,
}: AssessmentManagementPageProps) {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [publication, setPublication] = useState("all");
  const [page, setPage] = useState(1);

  const filters: AssessmentFilters = {
    page,
    limit: 9,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(category !== "all"
      ? { category: category as AssessmentCategory }
      : {}),
    ...(difficulty !== "all"
      ? { difficulty: difficulty as AssessmentDifficulty }
      : {}),
    ...(publication !== "all"
      ? { isPublished: publication === "published" }
      : {}),
  };

  const {
    data,
    isLoading,
    isError,
    error,
  } = useAssessments(filters);

  const assessments = data?.data ?? [];
  const pagination = data?.pagination;

  const total = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const publishedCount = assessments.filter(
    (assessment) => assessment.isPublished
  ).length;
  const unpublishedCount = assessments.filter(
    (assessment) => !assessment.isPublished
  ).length;

  const deleteMutation = {
    // The actual mutation is declared below using React Query.
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(assessment: Assessment) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${assessment.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(assessment._id);
      await deleteAssessment(assessment._id);

      await queryClient.invalidateQueries({
        queryKey: assessmentKeys.lists(),
      });
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete this assessment.";

      window.alert(message);
    } finally {
      setDeletingId(null);
    }
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setDifficulty("all");
    setPublication("all");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <Link
          href={`${basePath}/create`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Create Assessment
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          title="Total assessments"
          value={total}
          icon={<ClipboardList className="h-5 w-5" />}
        />

        <SummaryCard
          title="Published on this page"
          value={publishedCount}
          icon={<Award className="h-5 w-5" />}
        />

        <SummaryCard
          title="Unpublished on this page"
          value={unpublishedCount}
          icon={<Clock3 className="h-5 w-5" />}
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search assessments..."
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item.replace("-", " ").replace(/\b\w/g, (char) =>
                  char.toUpperCase()
                )}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(event) => {
              setDifficulty(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="all">All difficulties</option>
            {difficulties.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={publication}
            onChange={(event) => {
              setPublication(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="all">All publication statuses</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
          </select>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-medium text-primary hover:underline"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Assessment list */}
      {isLoading ? (
        <div className="flex min-h-56 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error instanceof Error
            ? error.message
            : "Unable to load assessments. Please try again."}
        </div>
      ) : assessments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 font-semibold text-foreground">
            No assessments found
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create an assessment or change your filters.
          </p>
          <Link
            href={`${basePath}/create`}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            Create Assessment
          </Link>
        </div>
      ) : (
        <>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.06 },
              },
            }}
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {assessments.map((assessment) => (
              <motion.article
                key={assessment._id}
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.25 }}
                className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium capitalize text-primary">
                    {assessment.category}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      assessment.isPublished
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {assessment.isPublished ? "Published" : "Unpublished"}
                  </span>
                </div>

                <h2 className="mt-4 line-clamp-2 text-lg font-semibold text-foreground">
                  {assessment.title}
                </h2>

                <p className="mt-2 line-clamp-2 min-h-10 text-sm text-muted-foreground">
                  {assessment.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-medium capitalize ${getDifficultyClass(
                      assessment.difficulty
                    )}`}
                  >
                    {assessment.difficulty}
                  </span>
                  <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                    {assessment.duration} minutes
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-border py-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Total marks</p>
                    <p className="mt-1 font-semibold text-foreground">
                      {assessment.totalMarks}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Passing marks
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                      {assessment.passingMarks}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                  <span>
                    Questions:{" "}
                    {assessment.questions?.length ?? "Not available"}
                  </span>
                  <span>
                    {formatDate(assessment.createdAt)}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <Link
                    href={`${basePath}/${assessment._id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Link>

                  <Link
                    href={`${basePath}/${assessment._id}/edit`}
                    className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-foreground transition hover:bg-muted"
                    aria-label={`Edit ${assessment.title}`}
                    title="Edit assessment"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(assessment)}
                    disabled={deletingId === assessment._id}
                    className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`Delete ${assessment.title}`}
                    title="Delete assessment"
                  >
                    {deletingId === assessment._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </motion.article>
            ))}
          </motion.div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Page {pagination?.page ?? page} of {totalPages} · {total} assessments
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <span className="rounded-lg bg-primary/10 p-2 text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}