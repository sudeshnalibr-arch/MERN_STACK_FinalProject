"use client";

import { useCallback, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

import InterviewTimer from "./InterviewTimer";
import InterviewProgress from "./InterviewProgress";
import InterviewQuestion from "./InterviewQuestion";
import InterviewControls from "./InterviewControls";
import AnswerRecorder from "./AnswerRecorder";

import type {
  MockInterview,
  InterviewQuestionData,
  SubmitAnswerPayload,
  InterviewResponse,
} from "../mock-interview.types";

interface MockInterviewSessionProps {
  session: MockInterview;
  questions: InterviewQuestionData[];

  onSubmitAnswer: (
    payload: SubmitAnswerPayload
  ) => Promise<InterviewResponse>;

  onComplete: () => Promise<void>;

  isCompleting?: boolean;
}

interface LocalAnswer {
  questionId: string;
  answer: string;
  isSaved: boolean;
}

export default function MockInterviewSession({
  session,
  questions,
  onSubmitAnswer,
  onComplete,
  isCompleting = false,
}: MockInterviewSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const [answers, setAnswers] = useState<LocalAnswer[]>([]);

  const [isSaving, setIsSaving] = useState(false);

  const [isFinishing, setIsFinishing] = useState(false);

  const currentQuestion = questions[currentIndex];

  const currentAnswer = useMemo(() => {
    if (!currentQuestion) return "";

    return (
      answers.find(
        (item) => item.questionId === currentQuestion._id
      )?.answer ?? ""
    );
  }, [answers, currentQuestion]);

  const answeredQuestions = useMemo(() => {
    return answers.filter(
      (item) => item.isSaved && item.answer.trim().length > 0
    ).length;
  }, [answers]);

  const updateAnswer = useCallback(
    (answer: string) => {
      if (!currentQuestion) return;

      setAnswers((previous) => {
        const existing = previous.find(
          (item) => item.questionId === currentQuestion._id
        );

        if (existing) {
          return previous.map((item) =>
            item.questionId === currentQuestion._id
              ? {
                  ...item,
                  answer,
                  isSaved: false,
                }
              : item
          );
        }

        return [
          ...previous,
          {
            questionId: currentQuestion._id,
            answer,
            isSaved: false,
          },
        ];
      });
    },
    [currentQuestion]
  );

  const saveCurrentAnswer = async (): Promise<boolean> => {
    if (!currentQuestion) return false;

    const answer = currentAnswer.trim();

    if (!answer) {
      toast.error("Please enter your answer before continuing.");
      return false;
    }

    const existing = answers.find(
      (item) => item.questionId === currentQuestion._id
    );

    if (existing?.isSaved && existing.answer === answer) {
      return true;
    }

    try {
      setIsSaving(true);

      await onSubmitAnswer({
        questionId: currentQuestion._id,
        answer,
      });

      setAnswers((previous) => {
        const alreadyExists = previous.some(
          (item) => item.questionId === currentQuestion._id
        );

        if (alreadyExists) {
          return previous.map((item) =>
            item.questionId === currentQuestion._id
              ? { ...item, answer, isSaved: true }
              : item
          );
        }

        return [
          ...previous,
          {
            questionId: currentQuestion._id,
            answer,
            isSaved: true,
          },
        ];
      });

      toast.success("Answer saved successfully.");

      return true;
    } catch (error) {
      console.error("Failed to save answer:", error);
      toast.error("Unable to save your answer. Please try again.");

      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleNext = async () => {
    const saved = await saveCurrentAnswer();

    if (!saved) return;

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((previous) => previous + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((previous) => previous - 1);
    }
  };

  const handleComplete = async () => {
    if (isFinishing || isCompleting) return;

    const saved = await saveCurrentAnswer();

    if (!saved) return;

    // Check every question has a saved answer.
    const savedQuestionIds = new Set(
      answers
        .filter(
          (item) =>
            item.isSaved && item.answer.trim().length > 0
        )
        .map((item) => item.questionId)
    );

    // Include the current answer, which was just saved.
    savedQuestionIds.add(currentQuestion._id);

    const allQuestionsAnswered = questions.every((question) =>
      savedQuestionIds.has(question._id)
    );

    if (!allQuestionsAnswered) {
      toast.error(
        "Please answer and save all questions before finishing."
      );
      return;
    }

    try {
      setIsFinishing(true);
      await onComplete();
    } catch (error) {
      console.error("Failed to complete interview:", error);
      toast.error("Unable to complete the interview.");
    } finally {
      setIsFinishing(false);
    }
  };

  if (!questions.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          No interview questions are available.
        </p>
      </div>
    );
  }

  const isBusy = isSaving || isFinishing || isCompleting;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {session.role} Interview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {session.experienceLevel} · {session.difficulty} difficulty
          </p>
        </div>

        <InterviewTimer
          startedAt={session.startedAt}
          isRunning={session.status === "in-progress"}
        />
      </motion.div>

      {/* Progress */}
      <InterviewProgress
        currentQuestion={currentIndex + 1}
        totalQuestions={questions.length}
        answeredQuestions={answeredQuestions}
      />

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion._id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <InterviewQuestion
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
            answer={currentAnswer}
            onAnswerChange={updateAnswer}
            disabled={isBusy}
          />
        </motion.div>
      </AnimatePresence>

      {/* Optional audio recorder */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-2 font-medium text-foreground">
          Voice practice (optional)
        </h3>

        <p className="mb-4 text-sm text-muted-foreground">
          You can record your answer for practice. Audio is not uploaded
          or saved to your interview history.
        </p>

        <AnswerRecorder
          onRecordingComplete={(audioBlob) => {
            console.log("Local audio recording size:", audioBlob.size);
          }}
        />
      </div>

      {/* Controls */}
      <InterviewControls
        currentIndex={currentIndex}
        totalQuestions={questions.length}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onFinish={handleComplete}
        isCompleting={isBusy}
      />

      {isSaving && (
        <p className="text-center text-sm text-muted-foreground">
          Saving and evaluating your answer...
        </p>
      )}
    </div>
  );
}