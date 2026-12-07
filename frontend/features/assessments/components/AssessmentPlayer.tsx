
"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import type {
  Assessment,
  AssessmentAnswer,
  AssessmentQuestion,
} from "../assessment.types";

interface AssessmentPlayerProps {
  assessment: Assessment;
  onSubmit: (answers: AssessmentAnswer[]) => void | Promise<void>;
  isSubmitting?: boolean;
  initialAnswers?: AssessmentAnswer[];
  remainingSeconds?: number;
}

export default function AssessmentPlayer({
  assessment,
  onSubmit,
  isSubmitting = false,
  initialAnswers = [],
  remainingSeconds,
}: AssessmentPlayerProps) {
  const questions = assessment.questions ?? [];

  const [answers, setAnswers] = useState<
    Record<string, AssessmentAnswer>
  >(() =>
    Object.fromEntries(
      initialAnswers.map((answer) => [
        answer.questionId,
        answer,
      ])
    )
  );

  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(
    remainingSeconds ?? assessment.duration * 60
  );
  const [submitError, setSubmitError] = useState("");

  // Restore answers when initial answers are loaded or changed.
  useEffect(() => {
    setAnswers(
      Object.fromEntries(
        initialAnswers.map((answer) => [
          answer.questionId,
          answer,
        ])
      )
    );
  }, [initialAnswers]);

  // Initialize or update the countdown.
  useEffect(() => {
    setSecondsLeft(
      remainingSeconds ?? assessment.duration * 60
    );
  }, [remainingSeconds, assessment.duration]);

  // Countdown timer.
  useEffect(() => {
    if (submitted || isSubmitting || secondsLeft <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [submitted, isSubmitting, secondsLeft]);

  const updateAnswer = useCallback(
    (
      questionId: string,
      update: Partial<AssessmentAnswer>
    ) => {
      setAnswers((current) => ({
        ...current,
        [questionId]: {
          ...current[questionId],
          questionId,
          selectedAnswers:
            current[questionId]?.selectedAnswers ?? [],
          ...update,
        },
      }));
    },
    []
  );

  const submit = useCallback(async () => {
    if (submitted || isSubmitting) return;

    setSubmitError("");

    try {
      await onSubmit(Object.values(answers));
      setSubmitted(true);
    } catch (error) {
      console.error("Assessment submission failed:", error);
      setSubmitError(
        "Unable to submit your assessment. Please try again."
      );
    }
  }, [answers, submitted, isSubmitting, onSubmit]);

  // Automatically submit when the timer reaches zero.
  useEffect(() => {
    if (secondsLeft === 0 && !submitted && !isSubmitting) {
      void submit();
    }
  }, [secondsLeft, submitted, isSubmitting, submit]);

  function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  }

  function toggleMultipleAnswer(
    questionId: string,
    optionText: string,
    checked: boolean
  ) {
    const currentAnswers =
      answers[questionId]?.selectedAnswers ?? [];

    const updatedAnswers = checked
      ? [...currentAnswers, optionText]
      : currentAnswers.filter((answer) => answer !== optionText);

    updateAnswer(questionId, {
      selectedAnswers: updatedAnswers,
    });
  }

  function renderQuestion(
    question: AssessmentQuestion,
    index: number
  ) {
    const questionId = question._id;

    if (!questionId) {
      return null;
    }

    const selectedAnswers =
      answers[questionId]?.selectedAnswers ?? [];

    const writtenAnswer =
      answers[questionId]?.writtenAnswer ?? "";

    return (
      <motion.div
        key={questionId}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.04 }}
        className="rounded-xl border border-border bg-card p-5"
      >
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-primary">
              Question {index + 1} · {question.questionType}
            </p>

            <h3 className="font-semibold text-foreground">
              {question.question}
            </h3>
          </div>

          <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            {question.marks} marks
          </span>
        </div>

        {/* MCQ: Select one answer */}
        {question.questionType === "mcq" && (
          <div className="space-y-3">
            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition hover:border-primary"
              >
                <input
                  type="radio"
                  name={questionId}
                  value={option.text}
                  checked={selectedAnswers.includes(option.text)}
                  onChange={() =>
                    updateAnswer(questionId, {
                      selectedAnswers: [option.text],
                    })
                  }
                  disabled={submitted || isSubmitting}
                  className="accent-primary"
                />

                <span className="text-sm text-foreground">
                  {option.text}
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Multiple select: Select multiple answers */}
        {question.questionType === "multiple-select" && (
          <div className="space-y-3">
            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition hover:border-primary"
              >
                <input
                  type="checkbox"
                  checked={selectedAnswers.includes(option.text)}
                  onChange={(event) =>
                    toggleMultipleAnswer(
                      questionId,
                      option.text,
                      event.target.checked
                    )
                  }
                  disabled={submitted || isSubmitting}
                  className="accent-primary"
                />

                <span className="text-sm text-foreground">
                  {option.text}
                </span>
              </label>
            ))}
          </div>
        )}

        {/* True / False */}
        {question.questionType === "true-false" && (
          <div className="flex flex-wrap gap-4">
            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-5 py-3 transition hover:border-primary"
              >
                <input
                  type="radio"
                  name={questionId}
                  value={option.text}
                  checked={selectedAnswers.includes(option.text)}
                  onChange={() =>
                    updateAnswer(questionId, {
                      selectedAnswers: [option.text],
                    })
                  }
                  disabled={submitted || isSubmitting}
                  className="accent-primary"
                />

                <span className="text-sm text-foreground">
                  {option.text}
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Descriptive and coding answers */}
        {(question.questionType === "descriptive" ||
          question.questionType === "coding") && (
          <div>
            <textarea
              rows={question.questionType === "coding" ? 12 : 6}
              value={writtenAnswer}
              onChange={(event) =>
                updateAnswer(questionId, {
                  writtenAnswer: event.target.value,
                })
              }
              disabled={submitted || isSubmitting}
              placeholder={
                question.questionType === "coding"
                  ? "Write your code here..."
                  : "Write your answer here..."
              }
              className="w-full rounded-lg border border-border bg-background p-3 font-mono text-sm text-foreground outline-none transition focus:border-primary disabled:opacity-60"
            />

            {question.questionType === "coding" && (
              <p className="mt-2 text-xs text-muted-foreground">
                Your code will be submitted as a written answer.
                Language selection is not currently supported by
                the backend.
              </p>
            )}
          </div>
        )}
      </motion.div>
    );
  }

  const answeredCount = Object.values(answers).filter(
    (answer) =>
      answer.selectedAnswers.length > 0 ||
      Boolean(answer.writtenAnswer?.trim())
  ).length;

  return (
    <div className="space-y-6">
      {/* Header and timer */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {assessment.title}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {answeredCount} of {questions.length} questions answered
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-muted-foreground">
            Time remaining
          </p>

          <p
            className={`text-xl font-bold tabular-nums ${
              secondsLeft <= 60
                ? "text-destructive"
                : "text-primary"
            }`}
          >
            {formatTime(secondsLeft)}
          </p>
        </div>
      </div>

      {/* Questions */}
      {questions.length > 0 ? (
        <div className="space-y-5">
          {questions.map((question, index) =>
            renderQuestion(question, index)
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
          No questions are available for this assessment.
        </div>
      )}

      {/* Submission error */}
      {submitError && (
        <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}

      {/* Submit button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void submit()}
          disabled={
            submitted ||
            isSubmitting ||
            questions.length === 0
          }
          className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitted
            ? "Assessment submitted"
            : isSubmitting
              ? "Submitting..."
              : "Submit assessment"}
        </button>
      </div>
    </div>
  );
}
