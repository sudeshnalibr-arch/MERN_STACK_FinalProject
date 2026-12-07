
"use client";

import { motion } from "framer-motion";
import {
  Clock,
  FileQuestion,
  Award,
  Target,
  BookOpen,
} from "lucide-react";
import type { Assessment } from "../assessment.types";

interface AssessmentDetailsProps {
  assessment: Assessment;
  onStart?: () => void;
  isStarting?: boolean;
}

export default function AssessmentDetails({
  assessment,
  onStart,
  isStarting = false,
}: AssessmentDetailsProps) {
  const questionCount = assessment.questions?.length ?? 0;

  const details = [
    {
      label: "Duration",
      value: `${assessment.duration} min`,
      icon: Clock,
    },
    {
      label: "Questions",
      value: questionCount,
      icon: FileQuestion,
    },
    {
      label: "Total marks",
      value: assessment.totalMarks,
      icon: Award,
    },
    {
      label: "Passing marks",
      value: assessment.passingMarks,
      icon: Target,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      {/* Assessment heading */}
      <div>
        <div className="mb-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-medium capitalize text-primary">
            {assessment.category.replace("-", " ")}
          </span>

          <span className="rounded-full bg-muted px-3 py-1 capitalize text-muted-foreground">
            {assessment.difficulty}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          {assessment.title}
        </h1>

        <p className="mt-2 text-muted-foreground">
          {assessment.description}
        </p>
      </div>

      {/* Assessment statistics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {details.map((detail, index) => {
          const Icon = detail.icon;

          return (
            <motion.div
              key={detail.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-lg border border-border bg-background p-3"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon size={16} />
                <p className="text-sm">{detail.label}</p>
              </div>

              <p className="mt-2 font-semibold text-foreground">
                {detail.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Assessment information */}
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 font-semibold text-foreground">
          <BookOpen size={18} />
          About this assessment
        </h2>

        <p className="text-sm leading-6 text-muted-foreground">
          This assessment contains {questionCount} questions and has a
          duration of {assessment.duration} minutes. You need at least{" "}
          {assessment.passingMarks} marks to pass.
        </p>
      </div>

      {/* Start assessment button */}
      {onStart && (
        <button
          type="button"
          onClick={onStart}
          disabled={isStarting}
          className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isStarting ? "Starting..." : "Start assessment"}
        </button>
      )}
    </motion.section>
  );
}
