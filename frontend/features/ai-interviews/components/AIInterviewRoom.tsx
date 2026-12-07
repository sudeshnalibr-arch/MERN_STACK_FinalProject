
"use client";

import { useState } from "react";

import { useAIInterview } from "../hooks/useAIInterview";
import { useSubmitAIAnswer } from "../hooks/useSubmitAIAnswer";
import { useCompleteAIInterview } from "../hooks/useCompleteAIInterview";

import AIQuestionCard from "./AIQuestionCard";
import AIAnswerInput from "./AIAnswerInput";

interface AIInterviewRoomProps {
  id: string;
}

export default function AIInterviewRoom({
  id,
}: AIInterviewRoomProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: interview, isLoading, isError } = useAIInterview(id);

  const answerMutation = useSubmitAIAnswer();
  const completeMutation = useCompleteAIInterview();

  if (isLoading) return <p>Preparing your interview...</p>;

  if (isError || !interview) {
    return <p>Unable to load this interview.</p>;
  }

  const questions = interview.questions;
  const currentQuestion = questions[currentIndex];

  if (!questions.length) {
    return <p>No questions are available for this interview yet.</p>;
  }

  if (interview.status === "completed") {
    return <p>Your interview is completed. View your feedback report.</p>;
  }

  function handleAnswer(answer: string) {
    if (!currentQuestion) return;

    answerMutation.mutate(
      {
        id,
        payload: {
          questionId: currentQuestion._id,
          answer,
        },
      },
      {
        onSuccess: () => {
          if (currentIndex < questions.length - 1) {
            setCurrentIndex((previous) => previous + 1);
          }
        },
      }
    );
  }

  function handleComplete() {
    completeMutation.mutate(id);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <AIQuestionCard
        question={currentQuestion}
        currentNumber={currentIndex + 1}
        totalQuestions={questions.length}
      />

      <AIAnswerInput
        isSubmitting={answerMutation.isPending}
        onSubmit={handleAnswer}
      />

      {answerMutation.isError && (
        <p className="form-error">
          Your answer could not be submitted. Please try again.
        </p>
      )}

      {currentIndex === questions.length - 1 && (
        <button
          type="button"
          onClick={handleComplete}
          disabled={completeMutation.isPending}
          className="btn-primary disabled:opacity-50"
        >
          {completeMutation.isPending
            ? "Completing..."
            : "Complete interview"}
        </button>
      )}
    </div>
  );
}
