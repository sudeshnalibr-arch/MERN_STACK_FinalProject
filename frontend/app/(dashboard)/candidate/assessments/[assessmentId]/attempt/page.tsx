"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Send,
} from "lucide-react";

import { useStartAssessment } from "@/features/assessments/hooks/useStartAssessment";
import { useSubmitAssessment } from "@/features/assessments/hooks/useSubmitAssessment";

import { getErrorMessage } from "@/lib/get-error-message";

import type {
  AssessmentQuestion,
  StartAttemptResponse,
  SubmitAssessmentPayload,
} from "@/features/assessments/assessment.types";

type StartData = StartAttemptResponse["data"];

type AnswerState = {
  selectedAnswers: string[];
  writtenAnswer: string;
};

export default function CandidateAssessmentAttemptPage() {
  const params = useParams<{ assessmentId: string }>();
  const searchParams = useSearchParams();
 

  // sessionId is the assessment ID in this route.
  const assessmentId = params.assessmentId;
  const requestedAttemptId = searchParams.get("attemptId");

  const [attemptData, setAttemptData] = useState<StartData | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [pageError, setPageError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    attemptId: string;
    status: string;
    obtainedMarks: number;
    totalMarks: number;
    percentage: number;
    passed: boolean | null;
    pendingEvaluationCount: number;
  } | null>(null);

  const initialized = useRef(false);
  const submitted = useRef(false);

  const startMutation = useStartAssessment();
  const submitMutation = useSubmitAssessment();

  // Load the attempt from sessionStorage or ask the backend to resume it.
  useEffect(() => {
    if (!assessmentId || initialized.current) return;

    initialized.current = true;

    const initializeAttempt = async () => {
      try {
        setPageError("");

        let savedAttempt: StartData | null = null;

        if (requestedAttemptId) {
          const stored = sessionStorage.getItem(
            `assessment-attempt-${requestedAttemptId}`,
          );

          if (stored) {
            const parsed = JSON.parse(stored) as StartData;

            if (parsed.attemptId === requestedAttemptId) {
              savedAttempt = parsed;
            }
          }
        }

        // If browser storage is missing, call startAssessment.
        // The backend resumes an existing in-progress attempt.
        if (!savedAttempt) {
          savedAttempt = await startMutation.mutateAsync(assessmentId);
        }

        if (!savedAttempt.questions?.length) {
          throw new Error("No questions are available for this assessment.");
        }

        setAttemptData(savedAttempt);

        sessionStorage.setItem(
          `assessment-attempt-${savedAttempt.attemptId}`,
          JSON.stringify(savedAttempt),
        );

        const initialAnswers: Record<string, AnswerState> = {};

        savedAttempt.questions.forEach((question) => {
          if (!question._id) return;

          initialAnswers[question._id] = {
            selectedAnswers: [],
            writtenAnswer: "",
          };
        });

        setAnswers(initialAnswers);

        const startedAt = new Date(savedAttempt.startedAt).getTime();
        const durationSeconds = savedAttempt.assessment.duration * 60;
        const deadline = startedAt + durationSeconds * 1000;

        setRemainingSeconds(
          Math.max(0, Math.floor((deadline - Date.now()) / 1000)),
        );
      } catch (error) {
        console.log("Assessment start error:", error);

        let message = "Unable to load this assessment.";

        if (
          typeof error === "object" &&
          error !== null &&
          "response" in error
        ) {
          const axiosError = error as {
            response?: {
              data?: {
                message?: string;
              };
            };
          };

          message = axiosError.response?.data?.message || message;
        } else if (error instanceof Error) {
          message = error.message;
        }

        setPageError(message);
      }
    };

    initializeAttempt();
  }, [assessmentId, requestedAttemptId]);

  const handleSubmit = useCallback(async () => {
    if (!attemptData || submitted.current || isSubmitting) return;

    submitted.current = true;
    setIsSubmitting(true);
    setPageError("");

    try {
      const payload: SubmitAssessmentPayload = {
        answers: attemptData.questions.map((question) => {
          const questionId = question._id ?? "";
          const answer = answers[questionId];

          return {
            questionId,
            selectedAnswers: answer?.selectedAnswers ?? [],
            writtenAnswer: answer?.writtenAnswer ?? "",
          };
        }),
      };

      const result = await submitMutation.mutateAsync({
        attemptId: attemptData.attemptId,
        payload,
      });

      setSubmissionResult(result);

      sessionStorage.removeItem(`assessment-attempt-${attemptData.attemptId}`);
    } catch (error) {
      submitted.current = false;

      setPageError(getErrorMessage(error, "Unable to submit your assessment."));
    } finally {
      setIsSubmitting(false);
    }
  }, [attemptData, answers, isSubmitting, submitMutation]);

  // Countdown timer.
  useEffect(() => {
    if (!attemptData || submissionResult || submitted.current) return;

    if (remainingSeconds <= 0) {
      handleSubmit();
      return;
    }

    const timer = window.setTimeout(() => {
      setRemainingSeconds((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [attemptData, remainingSeconds, submissionResult, handleSubmit]);

  const updateSelectedAnswers = (
    questionId: string,
    selectedAnswers: string[],
  ) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: {
        ...previous[questionId],
        selectedAnswers,
        writtenAnswer: previous[questionId]?.writtenAnswer ?? "",
      },
    }));
  };

  const updateWrittenAnswer = (questionId: string, writtenAnswer: string) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: {
        ...previous[questionId],
        selectedAnswers: previous[questionId]?.selectedAnswers ?? [],
        writtenAnswer,
      },
    }));
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(
      2,
      "0",
    )}`;
  };

  const isAnswered = (question: AssessmentQuestion) => {
    if (!question._id) return false;

    const answer = answers[question._id];

    if (!answer) return false;

    if (
      question.questionType === "descriptive" ||
      question.questionType === "coding"
    ) {
      return answer.writtenAnswer.trim().length > 0;
    }

    return answer.selectedAnswers.length > 0;
  };

  if (pageError && !attemptData) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <AlertCircle className="mb-3 h-8 w-8 text-destructive" />
          <h2 className="text-xl font-semibold text-foreground">
            Unable to start assessment
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{pageError}</p>

          <Link
            href="/candidate/assessments"
            className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Back to assessments
          </Link>
        </div>
      </div>
    );
  }

  if (!attemptData) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading your assessment...
      </div>
    );
  }

  if (submissionResult) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl p-6"
      >
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />

          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Assessment submitted
          </h1>

          <p className="mt-2 text-muted-foreground">
            Your answers have been submitted successfully.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-4 text-left sm:grid-cols-3">
            <ResultItem
              label="Obtained marks"
              value={`${submissionResult.obtainedMarks}/${submissionResult.totalMarks}`}
            />
            <ResultItem
              label="Percentage"
              value={`${submissionResult.percentage.toFixed(2)}%`}
            />
            <ResultItem label="Status" value={submissionResult.status} />
          </div>

          {submissionResult.pendingEvaluationCount > 0 && (
            <p className="mt-5 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
              {submissionResult.pendingEvaluationCount} answer(s) are waiting
              for manual evaluation. Your final result may change.
            </p>
          )}

          <Link
            href="/candidate/assessments/my-attempts"
            className="mt-7 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
          >
            View my attempts
          </Link>
        </div>
      </motion.div>
    );
  }

  const questions = attemptData.questions;
  const question = questions[currentQuestion];
  const questionId = question?._id ?? "";
  const currentAnswer = answers[questionId];

  const toggleOption = (optionText: string) => {
    if (!question._id) return;

    const selected = currentAnswer?.selectedAnswers ?? [];

    if (question.questionType === "multiple-select") {
      const updated = selected.includes(optionText)
        ? selected.filter((item) => item !== optionText)
        : [...selected, optionText];

      updateSelectedAnswers(question._id, updated);
    } else {
      updateSelectedAnswers(question._id, [optionText]);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-muted-foreground">Assessment</p>
          <h1 className="text-xl font-bold text-foreground">
            {attemptData.assessment.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {questions.length} questions · {attemptData.assessment.totalMarks}{" "}
            marks
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg px-4 py-3 font-semibold ${
            remainingSeconds <= 60
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-foreground"
          }`}
        >
          <Clock className="h-5 w-5" />
          <span className="tabular-nums">{formatTime(remainingSeconds)}</span>
        </div>
      </div>

      {pageError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {pageError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        {/* Question */}
        <motion.section
          key={questionId}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl border border-border bg-card p-5 sm:p-7"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </span>

            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              {question.marks} marks
            </span>
          </div>

          <h2 className="text-lg font-semibold leading-relaxed text-foreground">
            {question.question}
          </h2>

          <p className="mt-2 text-xs capitalize text-muted-foreground">
            {question.questionType.replace("-", " ")}
          </p>

          {(question.questionType === "mcq" ||
            question.questionType === "multiple-select" ||
            question.questionType === "true-false") && (
            <div className="mt-6 space-y-3">
              {question.options.map((option, index) => {
                const selected =
                  currentAnswer?.selectedAnswers.includes(option.text) ?? false;

                return (
                  <button
                    key={`${option.text}-${index}`}
                    type="button"
                    onClick={() => toggleOption(option.text)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left transition ${
                      selected
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                        question.questionType === "multiple-select"
                          ? "rounded"
                          : "rounded-full"
                      } ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground"
                      }`}
                    >
                      {selected && <CheckCircle2 className="h-4 w-4" />}
                    </span>

                    <span className="text-sm text-foreground">
                      {option.text}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {(question.questionType === "descriptive" ||
            question.questionType === "coding") && (
            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-foreground">
                Your answer
              </label>

              <textarea
                value={currentAnswer?.writtenAnswer ?? ""}
                onChange={(event) =>
                  question._id &&
                  updateWrittenAnswer(question._id, event.target.value)
                }
                rows={question.questionType === "coding" ? 14 : 7}
                placeholder={
                  question.questionType === "coding"
                    ? "Write your code here..."
                    : "Type your answer here..."
                }
                className="w-full rounded-lg border border-border bg-background p-4 font-mono text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentQuestion === 0}
              onClick={() => setCurrentQuestion((value) => value - 1)}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQuestion((value) => value + 1)}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit assessment
              </button>
            )}
          </div>
        </motion.section>

        {/* Question navigation */}
        <aside className="h-fit rounded-xl border border-border bg-card p-5">
          <h3 className="font-semibold text-foreground">Question overview</h3>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((item, index) => {
              const answered = isAnswered(item);
              const active = index === currentQuestion;

              return (
                <button
                  key={item._id ?? index}
                  type="button"
                  onClick={() => setCurrentQuestion(index)}
                  className={`h-10 rounded-lg border text-sm font-medium ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : answered
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-2 text-xs text-muted-foreground">
            <p>Green: Answered</p>
            <p>Default: Not answered</p>
            <p>Solid: Current question</p>
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">
              Answered:{" "}
              <strong className="text-foreground">
                {questions.filter(isAnswered).length}
              </strong>{" "}
              / {questions.length}
            </p>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="mt-4 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit assessment"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ResultItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold capitalize text-foreground">{value}</p>
    </div>
  );
}
