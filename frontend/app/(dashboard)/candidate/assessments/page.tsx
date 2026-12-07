
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Clock3,
  Search,
  Award,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { useAssessments } from "@/features/assessments/hooks/useAssessments";
import type {
  AssessmentCategory,
  AssessmentDifficulty,
  AssessmentFilters,
} from "@/features/assessments/assessment.types";

const categories: AssessmentCategory[] = [
  "technical",
  "aptitude",
  "coding",
  "communication",
  "general",
];

const difficulties: AssessmentDifficulty[] = [
  "easy",
  "medium",
  "hard",
];

export default function CandidateAssessmentsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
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
  };

  const { data, isLoading, isError, error } = useAssessments(filters);

  // Backend automatically returns only published assessments to candidates.
  const assessments = data?.data ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-bold text-foreground">
          Available Assessments
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Test your skills and track your assessment performance.
        </p>
      </motion.div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Available on this page
            </p>
            <ClipboardList className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">
            {isLoading ? "—" : assessments.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Total available
            </p>
            <Award className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground">
            {isLoading ? "—" : pagination?.total ?? 0}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="grid gap-3 md:grid-cols-3">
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
                {item.charAt(0).toUpperCase() + item.slice(1)}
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
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-56 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Unable to load assessments."}
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && assessments.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 font-semibold text-foreground">
            No assessments available
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Published assessments will appear here when they become available.
          </p>
        </div>
      )}

      {/* Assessment cards */}
      {!isLoading && !isError && assessments.length > 0 && (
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
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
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
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium capitalize text-primary">
                    {assessment.category}
                  </span>

                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground">
                    {assessment.difficulty}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-semibold text-foreground">
                  {assessment.title}
                </h2>

                <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-6 text-muted-foreground">
                  {assessment.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-border py-4">
                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock3 className="h-4 w-4" />
                      <span className="text-xs">Duration</span>
                    </div>
                    <p className="mt-1 font-semibold text-foreground">
                      {assessment.duration} minutes
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Award className="h-4 w-4" />
                      <span className="text-xs">Total marks</span>
                    </div>
                    <p className="mt-1 font-semibold text-foreground">
                      {assessment.totalMarks}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Passing marks: {assessment.passingMarks}</span>
                  <span>
                    {assessment.questions?.length ?? "—"} questions
                  </span>
                </div>

                <Link
                  href={`/candidate/assessments/${assessment._id}`}
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  View Assessment
                </Link>
              </motion.article>
            ))}
          </motion.div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Page {pagination?.page ?? page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted disabled:opacity-40"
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
