
"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Assessment } from "../assessment.types";
import AssessmentCard from "./AssessmentCard";

interface AssessmentListProps {
  assessments: Assessment[];
  emptyMessage?: string;
}

export default function AssessmentList({
  assessments,
  emptyMessage = "No assessments found.",
}: AssessmentListProps) {
  if (!assessments.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground"
      >
        {emptyMessage}
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      <AnimatePresence mode="popLayout">
        {assessments.map((assessment, index) => (
          <motion.div
            key={assessment._id}
            layout
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{
              duration: 0.25,
              delay: index * 0.05,
            }}
          >
            <AssessmentCard assessment={assessment} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
