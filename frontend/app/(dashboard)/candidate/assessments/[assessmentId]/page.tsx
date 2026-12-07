"use client";

import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  AlertCircle,
  Clock3,
  Award,
  ClipboardList,
  Loader2,
  Play,
} from "lucide-react";

import { useAssessment } from "@/features/assessments/hooks/useAssessment";
import { useStartAssessment } from "@/features/assessments/hooks/useStartAssessment";
import { getErrorMessage } from "@/lib/get-error-message";

export default function CandidateAssessmentDetailsPage() {
  const params = useParams<{ assessmentId: string }>();
  const router = useRouter();

  const assessmentId = params.assessmentId;

  const {
    data: assessment,
    isLoading,
    isError,
    error,
  } = useAssessment(assessmentId);

  const startMutation = useStartAssessment();

  async function handleStartAssessment() {
    try {
      const result = await startMutation.mutateAsync(assessmentId);

      // Keep the start response available when the candidate navigates
      // to the attempt page.
      sessionStorage.setItem(
        `assessment-attempt-${result.attemptId}`,
        JSON.stringify(result),
      );

      router.push(
        `/candidate/assessments/${assessmentId}/attempt?attemptId=${result.attemptId}`,
      );
    } catch (error) {
      // console.error("Unable to start assessment:", error);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !assessment) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="font-semibold text-foreground">
          Unable to load assessment
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Assessment not found."}
        </p>
        <Link
          href="/candidate/assessments"
          className="mt-5 inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessments
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <Link
        href="/candidate/assessments"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to assessments
      </Link>

      <section className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
            {assessment.category}
          </span>
          <span className="rounded-md bg-muted px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
            {assessment.difficulty}
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-bold text-foreground">
          {assessment.title}
        </h1>

        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
          {assessment.description}
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Info
            icon={<Clock3 className="h-5 w-5" />}
            label="Duration"
            value={`${assessment.duration} minutes`}
          />
          <Info
            icon={<ClipboardList className="h-5 w-5" />}
            label="Questions"
            value={String(assessment.questions?.length ?? 0)}
          />
          <Info
            icon={<Award className="h-5 w-5" />}
            label="Total marks"
            value={String(assessment.totalMarks)}
          />
          <Info
            icon={<Award className="h-5 w-5" />}
            label="Passing marks"
            value={String(assessment.passingMarks)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-foreground">
          Before you start
        </h2>

        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>Make sure you have a stable internet connection.</li>
          <li>Complete the assessment within the allotted time.</li>
          <li>Review your answers before submitting.</li>
          <li>Do not refresh or close the browser while attempting.</li>
          <li>Once submitted, you cannot modify your answers.</li>
        </ul>

        {assessment.startDate && (
          <p className="mt-4 text-sm text-muted-foreground">
            Starts: {new Date(assessment.startDate).toLocaleString("en-IN")}
          </p>
        )}

        {assessment.endDate && (
          <p className="mt-2 text-sm text-muted-foreground">
            Ends: {new Date(assessment.endDate).toLocaleString("en-IN")}
          </p>
        )}

        {startMutation.isError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />

            <p className="text-sm text-destructive">
              {getErrorMessage(
                startMutation.error,
                "Unable to start assessment.",
              )}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleStartAssessment}
          disabled={startMutation.isPending}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {startMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {startMutation.isPending
            ? "Starting..."
            : "Start / Resume Assessment"}
        </button>
      </section>
    </motion.div>
  );
}

function Info({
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
