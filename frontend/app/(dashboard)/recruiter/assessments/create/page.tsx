"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ClipboardList } from "lucide-react";
import Link from "next/link";

import AssessmentForm from "@/features/assessments/components/AssessmentForm";
import { useCreateAssessment } from "@/features/assessments/hooks/useCreateAssessment";

export default function RecruiterCreateAssessmentPage() {
  const router = useRouter();
  const createMutation = useCreateAssessment();

  const handleSubmit = async (values: Parameters<
    typeof createMutation.mutateAsync
  >[0]) => {
    try {
      await createMutation.mutateAsync(values);
      router.push("/recruiter/assessments");
      router.refresh();
    } catch (error) {
      console.error("Failed to create assessment:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-5xl space-y-6"
    >
      <div>
        <Link
          href="/recruiter/assessments"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessments
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <ClipboardList className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Create Assessment
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Prepare an assessment for your recruitment process.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <AssessmentForm
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending}
        />

        {createMutation.isError && (
          <p className="mt-4 text-sm text-destructive">
            {createMutation.error instanceof Error
              ? createMutation.error.message
              : "Unable to create assessment. Please try again."}
          </p>
        )}
      </div>
    </motion.div>
  );
}