
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  Trophy,
  Target,
  TrendingUp,
  Lightbulb,
  ClipboardList,
} from "lucide-react";

import {
  useMockInterview,
} from "@/features/mock-interview/hooks/useMockInterview";

// Add this hook to your feature hooks when your response API is connected.
import {
  useMockInterviewResponses,
} from "@/features/mock-interview/hooks/useMockInterviewResponses";

export default function MockInterviewResultPage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;

  const {
    data: session,
    isLoading: isSessionLoading,
    isError: isSessionError,
  } = useMockInterview(sessionId);

  const {
    data: responses,
    isLoading: isResponsesLoading,
    isError: isResponsesError,
  } = useMockInterviewResponses(sessionId);

  if (isSessionLoading || isResponsesLoading) {
    return (
      <main className="p-8 text-center text-muted-foreground">
        Loading interview results...
      </main>
    );
  }

  if (isSessionError || isResponsesError || !session || !responses) {
    return (
      <main className="space-y-4 p-6 text-center">
        <p className="text-destructive">
          Unable to load interview results.
        </p>

        <Link
          href="/candidate/mock-interviews"
          className="text-primary hover:underline"
        >
          Back to Mock Interviews
        </Link>
      </main>
    );
  }

  if (session.status !== "completed") {
    return (
      <main className="space-y-4 p-6 text-center">
        <h1 className="text-xl font-semibold text-foreground">
          Results are not available yet
        </h1>

        <p className="text-sm text-muted-foreground">
          Complete your mock interview to view your results.
        </p>

        <Link
          href={`/candidate/mock-interviews/${sessionId}`}
          className="text-primary hover:underline"
        >
          Return to Interview
        </Link>
      </main>
    );
  }

  const totalQuestions = session.totalQuestions;
  const answeredQuestions = responses.length;

  const score = session.overallScore ?? 0;

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link
          href="/candidate/mock-interviews"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Mock Interviews
        </Link>

        <div className="mt-5">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Interview Results
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Your performance report for {session.role}.
          </p>
        </div>
      </motion.div>

      {/* Overall Score */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-8 border-primary/20">
            <span className="text-3xl font-bold text-primary">
              {score}
            </span>

            <span className="text-xs text-muted-foreground">
              out of 100
            </span>
          </div>

          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <Trophy className="h-6 w-6 text-primary" />

              <h2 className="text-xl font-bold text-foreground">
                Overall Performance
              </h2>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {session.overallFeedback ||
                "Your interview has been evaluated successfully."}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Questions",
            value: totalQuestions,
            icon: ClipboardList,
          },
          {
            label: "Answered Questions",
            value: answeredQuestions,
            icon: CheckCircle,
          },
          {
            label: "Overall Score",
            value: `${score}/100`,
            icon: Target,
          },
        ].map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.08 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <Icon className="h-6 w-6 text-primary" />

              <p className="mt-4 text-sm text-muted-foreground">
                {item.label}
              </p>

              <p className="mt-1 text-2xl font-bold text-foreground">
                {item.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Individual Question Results */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />

          <h2 className="text-xl font-bold text-foreground">
            Question-wise Evaluation
          </h2>
        </div>

        {responses.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            No submitted answers were found.
          </div>
        ) : (
          responses.map((response, index) => (
            <motion.div
              key={response._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="space-y-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-foreground">
                  Question {index + 1}
                </h3>

                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  {response.score ?? "N/A"}/100
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Your answer
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {response.answer}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Correctness", response.feedback.correctness],
                  ["Technical Accuracy", response.feedback.technicalAccuracy],
                  ["Clarity", response.feedback.clarity],
                  ["Completeness", response.feedback.completeness],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-sm font-semibold text-foreground">
                      {label}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {value || "No feedback available."}
                    </p>
                  </div>
                ))}
              </div>

              {response.strengths.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground">
                    Strengths
                  </h4>

                  <ul className="mt-2 space-y-1">
                    {response.strengths.map((strength, i) => (
                      <li
                        key={i}
                        className="text-sm text-muted-foreground"
                      >
                        • {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {response.improvements.length > 0 && (
                <div>
                  <h4 className="font-semibold text-foreground">
                    Areas for improvement
                  </h4>

                  <ul className="mt-2 space-y-1">
                    {response.improvements.map((improvement, i) => (
                      <li
                        key={i}
                        className="text-sm text-muted-foreground"
                      >
                        • {improvement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {response.feedback.suggestedAnswer && (
                <div className="rounded-lg border border-border bg-muted/40 p-4">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-primary" />

                    <h4 className="font-semibold text-foreground">
                      Suggested Answer
                    </h4>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {response.feedback.suggestedAnswer}
                  </p>
                </div>
              )}
            </motion.div>
          ))
        )}
      </section>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/candidate/mock-interviews/create"
          className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Start Another Interview
        </Link>

        <Link
          href="/candidate/mock-interviews"
          className="rounded-lg border border-border px-5 py-3 text-sm font-medium text-foreground hover:bg-muted"
        >
          View All Interviews
        </Link>
      </div>
    </main>
  );
}
