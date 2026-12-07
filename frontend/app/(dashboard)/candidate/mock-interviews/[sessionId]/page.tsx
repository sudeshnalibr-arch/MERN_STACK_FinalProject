
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Play,
  Clock,
  ClipboardList,
} from "lucide-react";

import {
  useMockInterview,
  useStartMockInterview,
} from "@/features/mock-interview/hooks/useMockInterview";

import {
  completeMockInterview,
  getMockInterviewQuestions,
  submitMockInterviewResponse,
} from "@/features/mock-interview/mock-interview.api";

import MockInterviewSession from "@/features/mock-interview/components/MockInterviewSession";

import type {
  InterviewQuestionData,
  SubmitAnswerPayload,
} from "@/features/mock-interview/mock-interview.types";

export default function MockInterviewSessionPage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: session,
    isLoading,
    isError,
  } = useMockInterview(sessionId);

  const startMutation = useStartMockInterview();

  // Fetch questions only after the interview has started.
  const {
    data: questions = [],
    isLoading: isQuestionsLoading,
    isError: isQuestionsError,
  } = useQuery<InterviewQuestionData[]>({
    queryKey: ["mock-interviews", sessionId, "questions"],
    queryFn: () => getMockInterviewQuestions(sessionId),
    enabled: Boolean(sessionId && session?.status === "in-progress"),
  });

  // Submit and evaluate an answer.
  const answerMutation = useMutation({
    mutationFn: (payload: SubmitAnswerPayload) =>
      submitMockInterviewResponse(sessionId, payload),
  });

  // Complete the interview after all answers are saved.
  const completeMutation = useMutation({
    mutationFn: () => completeMockInterview(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["mock-interviews", sessionId],
      });

      queryClient.invalidateQueries({
        queryKey: ["mock-interviews"],
      });

      router.push(
        `/candidate/mock-interviews/${sessionId}/result`
      );
    },
  });

  const handleStart = () => {
    startMutation.mutate(sessionId);
  };

  if (isLoading) {
    return (
      <main className="p-8 text-center text-muted-foreground">
        Loading mock interview...
      </main>
    );
  }

  if (isError || !session) {
    return (
      <main className="space-y-4 p-6 text-center">
        <p className="text-destructive">
          Unable to load this mock interview.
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

  const isScheduled = session.status === "scheduled";
  const isInProgress = session.status === "in-progress";
  const isCompleted = session.status === "completed";
  const isCancelled = session.status === "cancelled";

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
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

        <div className="mt-5 rounded-xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {session.role} Mock Interview
              </h1>

              <p className="mt-2 text-sm text-muted-foreground">
                Prepare yourself and test your interview knowledge.
              </p>
            </div>

            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
              {session.status}
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Experience</p>
              <p className="mt-1 font-medium capitalize text-foreground">
                {session.experienceLevel}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Difficulty</p>
              <p className="mt-1 font-medium capitalize text-foreground">
                {session.difficulty}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Question Type</p>
              <p className="mt-1 font-medium capitalize text-foreground">
                {session.questionType}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Total Questions</p>
              <p className="mt-1 font-medium text-foreground">
                {session.totalQuestions}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {isScheduled && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center gap-3">
              <ClipboardList className="h-6 w-6 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">
                Interview Instructions
              </h2>
            </div>

            <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-muted-foreground">
              <li>You will answer {session.totalQuestions} questions.</li>
              <li>Read each question carefully before answering.</li>
              <li>Submit your answer before moving to the next question.</li>
              <li>Your answers will be evaluated and feedback will be generated.</li>
              <li>Complete all questions to see your interview result.</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6"
          >
            <div>
              <h2 className="font-semibold text-foreground">
                Ready to begin?
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Your interview timer will start when you begin.
              </p>
            </div>

            <button
              type="button"
              onClick={handleStart}
              disabled={startMutation.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {startMutation.isPending ? "Starting..." : "Start Interview"}
            </button>
          </motion.div>
        </>
      )}

      {isInProgress && (
        <>
          {isQuestionsLoading && (
            <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
              Loading your interview questions...
            </div>
          )}

          {isQuestionsError && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
              <p className="text-destructive">
                Unable to load interview questions.
              </p>
              <button
                type="button"
                onClick={() =>
                  queryClient.invalidateQueries({
                    queryKey: ["mock-interviews", sessionId, "questions"],
                  })
                }
                className="mt-3 text-sm font-medium text-primary hover:underline"
              >
                Try again
              </button>
            </div>
          )}

          {!isQuestionsLoading && !isQuestionsError && questions.length > 0 && (
            <MockInterviewSession
              session={session}
              questions={questions}
              onSubmitAnswer={(payload) =>
                answerMutation.mutateAsync(payload)
              }
              onComplete={async () => {
                await completeMutation.mutateAsync();
              }}
              isCompleting={completeMutation.isPending}
            />
          )}

          {!isQuestionsLoading &&
            !isQuestionsError &&
            questions.length === 0 && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
                <p className="text-destructive">
                  No questions were found for this interview.
                </p>
              </div>
            )}
        </>
      )}

      {isCompleted && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-semibold text-foreground">
            Interview completed
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Your overall score is {session.overallScore ?? "Not available"}.
          </p>

          <Link
            href={`/candidate/mock-interviews/${sessionId}/result`}
            className="mt-4 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            View Results
          </Link>
        </div>
      )}

      {isCancelled && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6">
          <h2 className="font-semibold text-destructive">
            This interview was cancelled.
          </h2>
        </div>
      )}

      {startMutation.isError && (
        <p className="text-sm text-destructive">
          Unable to start the interview. Please try again.
        </p>
      )}
    </main>
  );
}
