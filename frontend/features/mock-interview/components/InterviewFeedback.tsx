
"use client";

import { Award, MessageSquareText } from "lucide-react";

interface InterviewFeedbackProps {
  score: number | null;
  feedback: string;
}

export default function InterviewFeedback({
  score,
  feedback,
}: InterviewFeedbackProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
          <Award className="h-6 w-6" />
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            Interview feedback
          </h2>
          <p className="text-sm text-gray-500">
            Your interview performance
          </p>
        </div>
      </div>

      {score !== null && (
        <div className="mb-5">
          <p className="text-sm text-gray-500">Overall score</p>
          <p className="text-3xl font-bold text-emerald-600">
            {score}/100
          </p>
        </div>
      )}

      {feedback ? (
        <div className="flex gap-3">
          <MessageSquareText className="mt-1 h-5 w-5 shrink-0 text-gray-500" />
          <p className="whitespace-pre-wrap text-sm leading-7">
            {feedback}
          </p>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          Feedback has not been generated for this interview yet.
        </p>
      )}
    </div>
  );
}
