"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ClipboardList, Loader2 } from "lucide-react";

import AssessmentForm from "@/features/assessments/components/AssessmentForm";
import { useAssessment } from "@/features/assessments/hooks/useAssessment";
import { updateAssessment } from "@/features/assessments/assessment.api";
import { assessmentKeys } from "@/features/assessments/assessment.keys";

import type { AssessmentFormData } from "@/features/assessments/assessment.types";

interface AssessmentManagementEditProps {
  basePath: "/admin/assessments" | "/recruiter/assessments";
  sessionId: string;
}

export default function AssessmentManagementEdit({
  basePath,
  sessionId,
}: AssessmentManagementEditProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [errorMessage, setErrorMessage] = useState("");

  const {
    data: assessment,
    isLoading,
    isError,
    error,
  } = useAssessment(sessionId);

  const updateMutation = useMutation({
    mutationFn: (values: AssessmentFormData) => {
      return updateAssessment(sessionId, values);
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: assessmentKeys.detail(sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: assessmentKeys.lists(),
        }),
      ]);

      router.push(`${basePath}/${sessionId}`);
      router.refresh();
    },

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to update assessment.");
    },
  });

  const handleSubmit = async (values: AssessmentFormData) => {
    setErrorMessage("");
    await updateMutation.mutateAsync(values);
  };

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
        <h2 className="text-lg font-semibold text-foreground">
          Unable to load assessment
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Assessment not found."}
        </p>

        <Link
          href={basePath}
          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessments
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-5xl space-y-6"
    >
      <div>
        <Link
          href={`${basePath}/${sessionId}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessment details
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <ClipboardList className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Edit Assessment
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Update assessment information and publication settings.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <AssessmentForm
          assessment={assessment}
          onSubmit={handleSubmit}
          isSubmitting={updateMutation.isPending}
        />

        {errorMessage && (
          <p className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {errorMessage}
          </p>
        )}
      </div>
    </motion.div>
  );
}
