
"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  AlertCircle,
  Loader2,
  FileText,
  Code2,
  MessageSquare,
  CircleHelp,
} from "lucide-react";

import { getAssessmentAttemptResult } from "@/features/assessments/assessment.api";
import type {
  AssessmentResult,
  AssessmentResultAnswerDetail,
} from "@/features/assessments/assessment.types";

export default function CandidateAssessmentResultPage() {
  const params = useParams<{ assessmentId: string }>();
  const searchParams = useSearchParams();

  const assessmentId = params.assessmentId;
  const attemptId = searchParams.get("attemptId");

//   const {
//     data: result,
//     isLoading,
//     isError,
//     error,
//   } = useQuery<AssessmentResult>({
//     queryKey: ["assessment-attempt-result", attemptId],
//     queryFn: () => getAssessmentAttemptResult(attemptId!),
//     enabled: Boolean(attemptId),
//     retry: 1,
//   });

const { data: result, isLoading, isError, error } =
  useQuery<AssessmentResult>({
    queryKey: ["assessment-attempt-result", attemptId],
    queryFn: () => getAssessmentAttemptResult(attemptId!),
    enabled: Boolean(attemptId),
    retry: 1,
  });

  if (!attemptId) {
    return (
      <ResultMessage
        title="Attempt ID missing"
        message="We could not identify which assessment result you want to view."
        assessmentId={assessmentId}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        Loading your assessment result...
      </div>
    );
  }

  if (isError || !result) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to load your assessment result.";

    return (
      <ResultMessage
        title="Unable to load result"
        message={message}
        assessmentId={assessmentId}
      />
    );
  }

  const attempt = result.attempt;
  const assessment =
    typeof attempt.assessmentId === "object"
      ? attempt.assessmentId
      : null;

  const isEvaluated = attempt.status === "evaluated";
  const isPending = attempt.status === "submitted";
  const isAbandoned = attempt.status === "abandoned";

  const answeredCount = result.answerDetails.filter(
    (item) =>
      item.selectedAnswers.length > 0 ||
      (item.writtenAnswer?.trim().length ?? 0)> 0,
  ).length;

  const correctCount = result.answerDetails.filter(
    (item) => item.isCorrect === true,
  ).length;

  const incorrectCount = result.answerDetails.filter(
    (item) => item.isCorrect === false,
  ).length;

  const pendingCount = result.answerDetails.filter(
    (item) => item.isCorrect === null,
  ).length;

  const percentage = Number(attempt.percentage ?? 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6"
    >
      <Link
        href="/candidate/assessments/my-attempts"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my attempts
      </Link>

      {/* Result summary */}
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          {isEvaluated ? (
            attempt.passed ? (
              <CheckCircle2 className="h-16 w-16 text-primary" />
            ) : (
              <XCircle className="h-16 w-16 text-destructive" />
            )
          ) : isPending ? (
            <Clock className="h-16 w-16 text-primary" />
          ) : (
            <AlertCircle className="h-16 w-16 text-muted-foreground" />
          )}

          <h1 className="mt-4 text-2xl font-bold text-foreground">
            {isPending
              ? "Evaluation pending"
              : isAbandoned
                ? "Assessment abandoned"
                : attempt.passed
                  ? "Congratulations! You passed"
                  : "Assessment completed"}
          </h1>

          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {assessment?.title ?? "Assessment result"}
          </p>

          <span className="mt-4 rounded-full bg-muted px-4 py-1.5 text-xs font-semibold capitalize text-foreground">
            {attempt.status.replace("-", " ")}
          </span>
        </div>

        {isPending && (
          <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h2 className="font-semibold text-foreground">
                  Manual evaluation in progress
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {pendingCount} answer(s) require manual evaluation.
                  Your final marks and pass/fail status will be available
                  after evaluation is complete.
                </p>
              </div>
            </div>
          </div>
        )}

        {isAbandoned && (
          <p className="mt-6 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            This attempt was not completed within the allotted time.
            The score below reflects the answers evaluated before it
            was abandoned.
          </p>
        )}

        {/* Score */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            icon={<Award className="h-5 w-5" />}
            label="Obtained marks"
            value={`${attempt.obtainedMarks} / ${attempt.totalMarks}`}
          />

          <SummaryCard
            icon={<FileText className="h-5 w-5" />}
            label="Percentage"
            value={`${percentage.toFixed(2)}%`}
          />

          <SummaryCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            label="Passing marks"
            value={
              assessment
                ? String(assessment.passingMarks)
                : "Not available"
            }
          />
        </div>

        {/* Score progress */}
        <div className="mt-7">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-muted-foreground">Score progress</span>
            <span className="font-semibold text-foreground">
              {percentage.toFixed(2)}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{
                width: `${Math.min(100, Math.max(0, percentage))}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Answer statistics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total questions"
          value={String(result.answerDetails.length)}
        />
        <SummaryCard
          label="Answered"
          value={String(answeredCount)}
        />
        <SummaryCard
          label="Correct"
          value={String(correctCount)}
        />
        <SummaryCard
          label="Incorrect"
          value={String(incorrectCount)}
        />
      </section>

      {/* Question-wise result */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Question-wise evaluation
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your submitted answers and the marks awarded.
          </p>
        </div>

        {result.answerDetails.map((item, index) => (
          <QuestionResult
            key={item.question?._id ?? index}
            item={item}
            index={index}
          />
        ))}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/candidate/assessments"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          Browse assessments
        </Link>

        <Link
          href="/candidate/assessments/my-attempts"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-medium text-foreground transition hover:bg-muted"
        >
          View all attempts
        </Link>
      </div>
    </motion.div>
  );
}

function QuestionResult({
  item,
  index,
}: {
  item: AssessmentResultAnswerDetail;
  index: number;
}) {
  const question = item.question;

  if (!question) {
    return null;
  }

  const isPending = item.isCorrect === null;
  const isCorrect = item.isCorrect === true;
  const isIncorrect = item.isCorrect === false;

  const isWritten =
    question.questionType === "descriptive" ||
    question.questionType === "coding";

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.3) }}
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {isWritten ? (
            question.questionType === "coding" ? (
              <Code2 className="h-5 w-5 text-primary" />
            ) : (
              <MessageSquare className="h-5 w-5 text-primary" />
            )
          ) : (
            <CircleHelp className="h-5 w-5 text-primary" />
          )}

          <span className="text-sm font-semibold text-muted-foreground">
            Question {index + 1}
          </span>
        </div>

        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
          {item.marksObtained} / {question.marks} marks
        </span>
      </div>

      <h3 className="mt-4 font-semibold leading-relaxed text-foreground">
        {question.question}
      </h3>

      <p className="mt-2 text-xs capitalize text-muted-foreground">
        {question.questionType.replace("-", " ")}
      </p>

      {isWritten ? (
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-foreground">
            Your answer
          </p>

          <div className="whitespace-pre-wrap rounded-lg border border-border bg-background p-4 text-sm text-foreground">
            {item.writtenAnswer?.trim() || "No answer submitted"}
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          <p className="text-sm font-medium text-foreground">
            Your selected answer(s)
          </p>

          {item.selectedAnswers.length > 0 ? (
            item.selectedAnswers.map((answer, answerIndex) => (
              <div
                key={`${answer}-${answerIndex}`}
                className="rounded-lg border border-border bg-background p-3 text-sm text-foreground"
              >
                {answer}
              </div>
            ))
          ) : (
            <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
              No answer selected
            </p>
          )}
        </div>
      )}

      <div className="mt-5 flex items-center gap-2 text-sm">
        {isPending ? (
          <>
            <Clock className="h-4 w-4 text-primary" />
            <span className="font-medium text-primary">
              Awaiting manual evaluation
            </span>
          </>
        ) : isCorrect ? (
          <>
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span className="font-medium text-primary">
              Correct answer
            </span>
          </>
        ) : isIncorrect ? (
          <>
            <XCircle className="h-4 w-4 text-destructive" />
            <span className="font-medium text-destructive">
              Incorrect answer
            </span>
          </>
        ) : null}
      </div>

      {question.explanation && (
        <div className="mt-4 rounded-lg bg-muted p-4">
          <p className="text-sm font-semibold text-foreground">
            Explanation
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {question.explanation}
          </p>
        </div>
      )}
    </motion.article>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      {icon && <div className="mb-3 text-primary">{icon}</div>}
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function ResultMessage({
  title,
  message,
  assessmentId,
}: {
  title: string;
  message: string;
  assessmentId: string;
}) {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="rounded-xl border border-border bg-card p-7">
        <AlertCircle className="mb-3 h-8 w-8 text-destructive" />
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>

        <Link
          href={`/candidate/assessments/${assessmentId}`}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to assessment
        </Link>
      </div>
    </div>
  );
}
