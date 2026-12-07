"use client";

import { CheckCircle2, Clock, LoaderCircle } from "lucide-react";

interface ResumeStatusProps {
  parsedAt?: string;
  isParsing?: boolean;
}

export default function ResumeStatus({
  parsedAt,
  isParsing = false,
}: ResumeStatusProps) {
  if (isParsing) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
        <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
        Parsing...
      </span>
    );
  }

  if (parsedAt) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Parsed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <Clock className="h-3.5 w-3.5" />
      Not parsed
    </span>
  );
}