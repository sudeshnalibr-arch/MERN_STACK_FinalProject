
import { useCallback, useState } from "react";

import type {
  InterviewAnswer,
  SubmitAnswerPayload,
} from "../mock-interview.types";

export function useSubmitAnswer() {
  const [answers, setAnswers] = useState<InterviewAnswer[]>([]);

  const submitAnswer = useCallback(
    (payload: SubmitAnswerPayload) => {
      setAnswers((previous) => {
        const existingIndex = previous.findIndex(
          (item) => item.questionId === payload.questionId
        );

        const updatedAnswer: InterviewAnswer = {
          questionId: payload.questionId,
          answer: payload.answer,
          answeredAt: new Date().toISOString(),
        };

        if (existingIndex === -1) {
          return [...previous, updatedAnswer];
        }

        return previous.map((item, index) =>
          index === existingIndex ? updatedAnswer : item
        );
      });
    },
    []
  );

  const getAnswer = useCallback(
    (questionId: string) =>
      answers.find(
        (item) => item.questionId === questionId
      )?.answer ?? "",
    [answers]
  );

  return {
    answers,
    submitAnswer,
    getAnswer,
  };
}
