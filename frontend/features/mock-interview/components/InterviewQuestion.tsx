
"use client";

import { MessageSquareText } from "lucide-react";
import type { InterviewQuestionData } from "../mock-interview.types";

interface InterviewQuestionProps {
  question: InterviewQuestionData;
  questionNumber: number;
  totalQuestions: number;
  answer: string;
  onAnswerChange: (answer: string) => void;
  disabled?: boolean;
}

export default function InterviewQuestion({
  questionNumber,
  totalQuestions,
  question,
  answer,
  onAnswerChange,
  disabled = false,
}: InterviewQuestionProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary">
          <MessageSquareText className="h-5 w-5" />

          <span className="text-sm font-semibold">
            Interview question
          </span>
        </div>

        <span className="text-sm text-muted-foreground">
          {questionNumber} / {totalQuestions}
        </span>
      </div>

      <h2 className="mb-6 text-xl font-semibold leading-relaxed text-foreground">
        {question.question}
      </h2>

      <label
        htmlFor="interview-answer"
        className="mb-2 block text-sm font-medium text-foreground"
      >
        Your answer
      </label>

      <textarea
        id="interview-answer"
        value={answer}
        onChange={(event) => onAnswerChange(event.target.value)}
        disabled={disabled}
        placeholder="Write your answer here..."
        rows={7}
        className="w-full resize-y rounded-xl border border-border bg-background p-4 text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </div>
  );
}
