
"use client";

interface InterviewProgressProps {
  totalQuestions: number;
  answeredQuestions: number;
  currentQuestion: number;
}

export default function InterviewProgress({
  totalQuestions,
  answeredQuestions,
  currentQuestion,
}: InterviewProgressProps) {
  const progress =
    totalQuestions > 0
      ? (answeredQuestions / totalQuestions) * 100
      : 0;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">Interview progress</h3>

        <span className="text-sm text-gray-500">
          {answeredQuestions}/{totalQuestions} answered
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="mt-3 text-sm text-gray-500">
        Question {totalQuestions > 0 ? currentQuestion + 1 : 0} of{" "}
        {totalQuestions}
      </p>
    </div>
  );
}
