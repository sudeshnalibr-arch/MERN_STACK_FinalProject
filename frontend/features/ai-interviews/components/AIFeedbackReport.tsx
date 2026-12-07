
"use client";

import { useAIFeedback } from "../hooks/useAIFeedback";

interface AIFeedbackReportProps {
  id: string;
}

export default function AIFeedbackReport({
  id,
}: AIFeedbackReportProps) {
  const { data, isLoading, isError } = useAIFeedback(id);

  if (isLoading) return <p>Generating your feedback report...</p>;

  if (isError || !data) {
    return <p>Feedback is not available yet.</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">Overall score</p>

        <p className="mt-2 text-4xl font-bold">
          {data.overallScore}/100
        </p>

        <p className="mt-4">{data.summary}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Strengths</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {data.strengths.map((item: string, index: number) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Areas to improve</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {data.weaknesses.map((item: string, index: number) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Recommendations</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {data.recommendations.map((item: string, index: number) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
