
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, FileQuestion, Award, ArrowRight } from "lucide-react";
import type { Assessment } from "../assessment.types";

interface AssessmentCardProps {
  assessment: Assessment;
  href?: string;
}

export default function AssessmentCard({
  assessment,
  href,
}: AssessmentCardProps) {
  const destination =
    href ?? `/candidate/assessments/${assessment._id}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      {/* Category and difficulty */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
          {assessment.category.replace("-", " ")}
        </span>

        <span className="text-sm capitalize text-muted-foreground">
          {assessment.difficulty}
        </span>
      </div>

      {/* Assessment title */}
      <h3 className="text-lg font-semibold text-foreground">
        {assessment.title}
      </h3>

      {/* Description */}
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
        {assessment.description}
      </p>

      {/* Assessment information */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Clock size={16} />
          {assessment.duration} minutes
        </span>

        <span className="flex items-center gap-1.5">
          <Award size={16} />
          {assessment.totalMarks} marks
        </span>

        <span className="flex items-center gap-1.5">
          <FileQuestion size={16} />
          {assessment.questions?.length ?? "—"} questions
        </span>
      </div>

      {/* Passing marks */}
      <p className="mt-3 text-sm text-muted-foreground">
        Passing marks:{" "}
        <span className="font-medium text-foreground">
          {assessment.passingMarks}
        </span>
      </p>

      {/* View assessment */}
      <Link
        href={destination}
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        View assessment
        <ArrowRight size={16} />
      </Link>
    </motion.article>
  );
}
