
"use client";

import { ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";

interface InterviewControlsProps {
  currentIndex: number;
  totalQuestions: number;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
  isCompleting?: boolean;
}

export default function InterviewControls({
  currentIndex,
  totalQuestions,
  onPrevious,
  onNext,
  onFinish,
  isCompleting = false,
}: InterviewControlsProps) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={onPrevious}
        disabled={isFirst || isCompleting}
        className="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowLeft className="h-4 w-4" />
        Previous
      </button>

      {isLast ? (
        <button
          type="button"
          onClick={onFinish}
          disabled={isCompleting}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <CheckCircle className="h-4 w-4" />
          {isCompleting ? "Completing..." : "Finish interview"}
        </button>
      ) : (
        <button
          type="button"
          onClick={onNext}
          disabled={isCompleting}
          className="flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-700"
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
