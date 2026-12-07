
"use client";

import { motion } from "framer-motion";
import type { AssessmentQuestion } from "../assessment.types";

interface CodingQuestionProps {
  question: AssessmentQuestion;
  questionNumber: number;
  code: string;
  onCodeChange: (code: string) => void;
}

export default function CodingQuestion({
  question,
  questionNumber,
  code,
  onCodeChange,
}: CodingQuestionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-primary">
            Coding question
          </p>

          <h3 className="font-semibold text-foreground">
            {questionNumber}. {question.question}
          </h3>
        </div>

        <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          {question.marks} marks
        </span>
      </div>

      <div>
        <label
          htmlFor={`coding-answer-${question._id ?? questionNumber}`}
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Your solution
        </label>

        <textarea
          id={`coding-answer-${question._id ?? questionNumber}`}
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          placeholder="Write your code here..."
          rows={14}
          spellCheck={false}
          className="w-full resize-y rounded-lg border border-border bg-background p-4 font-mono text-sm text-foreground outline-none transition focus:border-primary"
        />

        <p className="mt-2 text-xs text-muted-foreground">
          Write your solution in the editor. Your code will be
          submitted as a written answer for evaluation.
        </p>
      </div>
    </motion.section>
  );
}
