
import type { AIInterviewQuestion } from "../ai-interview.types";

interface AIQuestionCardProps {
  question: AIInterviewQuestion;
  currentNumber: number;
  totalQuestions: number;
}

export default function AIQuestionCard({
  question,
  currentNumber,
  totalQuestions,
}: AIQuestionCardProps) {
  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Question {currentNumber}</span>
        <span>{totalQuestions} questions</span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{
            width: `${(currentNumber / totalQuestions) * 100}%`,
          }}
        />
      </div>

      <h2 className="mt-6 text-xl font-semibold">
        {question.questionText}
      </h2>

      <p className="mt-3 text-sm capitalize text-muted-foreground">
        {question.questionType} question
      </p>
    </section>
  );
}
