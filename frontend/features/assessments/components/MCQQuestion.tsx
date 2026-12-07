
"use client";

import { motion } from "framer-motion";
import type { AssessmentQuestion } from "../assessment.types";

interface MCQQuestionProps {
  question: AssessmentQuestion;
  questionNumber: number;
  selectedAnswer?: string;
  onSelect: (answer: string) => void;
  disabled?: boolean;
}

export default function MCQQuestion({
  question,
  questionNumber,
  selectedAnswer,
  onSelect,
  disabled = false,
}: MCQQuestionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-foreground">
          {questionNumber}. {question.question}
        </h3>

        <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          {question.marks} marks
        </span>
      </div>

      <div className="space-y-2">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === option.text;

          return (
            <motion.label
              key={`${question._id ?? questionNumber}-${index}`}
              whileHover={disabled ? undefined : { x: 3 }}
              className={`flex items-center gap-3 rounded-lg border p-3 transition ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/50"
              } ${
                disabled
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              }`}
            >
              <input
                type="radio"
                name={`question-${question._id ?? questionNumber}`}
                value={option.text}
                checked={isSelected}
                onChange={() => onSelect(option.text)}
                disabled={disabled}
                className="accent-primary"
              />

              <span className="text-sm text-foreground">
                {option.text}
              </span>
            </motion.label>
          );
        })}
      </div>
    </motion.section>
  );
}
