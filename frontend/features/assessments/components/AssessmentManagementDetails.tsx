"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Pencil,
  Clock3,
  Award,
  ClipboardList,
  CalendarDays,
  CircleHelp,
  Loader2,
} from "lucide-react";

import { useAssessment } from "@/features/assessments/hooks/useAssessment";
import type { Assessment } from "@/features/assessments/assessment.types";

interface AssessmentManagementDetailsProps {
  basePath: "/admin/assessments" | "/recruiter/assessments";
  assessmentId: string;
}

function formatDate(date?: string | null) {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getCreatorName(assessment: Assessment) {
  if (typeof assessment.createdBy === "string") {
    return "Creator information unavailable";
  }

  return assessment.createdBy?.name ?? "Unknown";
}

export default function AssessmentManagementDetails({
  basePath,
  assessmentId,
}: AssessmentManagementDetailsProps) {
  const { data: assessment, isLoading, isError, error } =
    useAssessment(assessmentId);

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !assessment) {
    return (
      <div className="space-y-4 rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="text-lg font-semibold text-foreground">
          Unable to load assessment
        </h2>

        <p className="text-sm text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Assessment not found. Please try again."}
        </p>

        <Link
          href={basePath}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessments
        </Link>
      </div>
    );
  }

  const questions = assessment.questions ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-5xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href={basePath}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to assessments
          </Link>

          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Assessment Details
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            View assessment information and its questions.
          </p>
        </div>

        <Link
          href={`${basePath}/${assessment._id}/edit`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Pencil className="h-4 w-4" />
          Edit Assessment
        </Link>
      </div>

      {/* Assessment overview */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
            {assessment.category}
          </span>

          <span className="rounded-md bg-muted px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
            {assessment.difficulty}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              assessment.isPublished
                ? "bg-emerald-50 text-emerald-700"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {assessment.isPublished ? "Published" : "Unpublished"}
          </span>
        </div>

        <h2 className="mt-5 text-2xl font-bold text-foreground">
          {assessment.title}
        </h2>

        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
          {assessment.description}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <InfoCard
            icon={<Clock3 className="h-5 w-5" />}
            label="Duration"
            value={`${assessment.duration} minutes`}
          />

          <InfoCard
            icon={<ClipboardList className="h-5 w-5" />}
            label="Total questions"
            value={String(questions.length)}
          />

          <InfoCard
            icon={<Award className="h-5 w-5" />}
            label="Total marks"
            value={String(assessment.totalMarks)}
          />

          <InfoCard
            icon={<Award className="h-5 w-5" />}
            label="Passing marks"
            value={String(assessment.passingMarks)}
          />
        </div>
      </section>

      {/* Additional information */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-foreground">
          Additional Information
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <DetailItem
            label="Created by"
            value={getCreatorName(assessment)}
          />

          <DetailItem
            label="Created on"
            value={formatDate(assessment.createdAt)}
          />

          <DetailItem
            label="Start date"
            value={formatDate(assessment.startDate)}
          />

          <DetailItem
            label="End date"
            value={formatDate(assessment.endDate)}
          />
        </div>
      </section>

      {/* Questions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Assessment Questions
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {questions.length} questions in this assessment
            </p>
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <CircleHelp className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              No questions are available for this assessment.
            </p>
          </div>
        ) : (
          questions.map((question, index) => (
            <motion.article
              key={question._id ?? `${question.order}-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold text-primary">
                  Question {index + 1}
                </span>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs capitalize text-muted-foreground">
                    {question.questionType.replace("-", " ")}
                  </span>

                  <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    {question.marks} marks
                  </span>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm font-medium leading-6 text-foreground">
                {question.question}
              </p>

              {question.options.length > 0 && (
                <div className="mt-4 space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <div
                      key={`${option.text}-${optionIndex}`}
                      className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground"
                    >
                      <span className="mr-2 text-muted-foreground">
                        {String.fromCharCode(65 + optionIndex)}.
                      </span>
                      {option.text}
                    </div>
                  ))}
                </div>
              )}

              {question.difficulty && (
                <p className="mt-4 text-xs capitalize text-muted-foreground">
                  Difficulty: {question.difficulty}
                </p>
              )}
            </motion.article>
          ))
        )}
      </section>

      {/* Bottom navigation */}
      <div className="flex justify-end">
        <Link
          href={basePath}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessments
        </Link>
      </div>
    </motion.div>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="flex items-center gap-2 text-primary">
        {icon}
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>

      <p className="mt-2 text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <CalendarDays className="h-4 w-4" />
        <p className="text-xs">{label}</p>
      </div>

      <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}