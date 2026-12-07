
"use client";

import { motion, AnimatePresence } from "framer-motion";
import type {
  AssessmentQuestion,
  QuestionType,
  AssessmentDifficulty,
} from "../assessment.types";

interface QuestionEditorProps {
  questions: AssessmentQuestion[];
  onChange: (questions: AssessmentQuestion[]) => void;
}

const inputClass =
  "mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none transition focus:border-primary";

const buttonClass =
  "rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:border-primary hover:bg-primary/5";

function createQuestion(
  questionType: QuestionType,
  order: number
): AssessmentQuestion {
  const options =
    questionType === "true-false"
      ? [{ text: "True" }, { text: "False" }]
      : questionType === "mcq" ||
          questionType === "multiple-select"
        ? [{ text: "" }, { text: "" }]
        : [];

  return {
    question: "",
    questionType,
    options,
    correctAnswers: [],
    explanation: "",
    marks: 1,
    difficulty: "medium",
    order,
  };
}

export default function QuestionEditor({
  questions,
  onChange,
}: QuestionEditorProps) {
  function updateQuestion(
    index: number,
    updated: AssessmentQuestion
  ) {
    const next = [...questions];
    next[index] = updated;
    onChange(next);
  }

  function addQuestion(questionType: QuestionType) {
    onChange([
      ...questions,
      createQuestion(questionType, questions.length + 1),
    ]);
  }

  function removeQuestion(index: number) {
    const next = questions
      .filter((_, i) => i !== index)
      .map((question, i) => ({
        ...question,
        order: i + 1,
      }));

    onChange(next);
  }

  function updateOption(
    questionIndex: number,
    optionIndex: number,
    newText: string
  ) {
    const question = questions[questionIndex];
    const oldText = question.options[optionIndex].text;

    const options = [...question.options];
    options[optionIndex] = { text: newText };

    const correctAnswers = (question.correctAnswers ?? []).map(
      (answer) => (answer === oldText ? newText : answer)
    );

    updateQuestion(questionIndex, {
      ...question,
      options,
      correctAnswers,
    });
  }

  function toggleCorrectAnswer(
    questionIndex: number,
    optionText: string,
    checked: boolean
  ) {
    const question = questions[questionIndex];
    const currentAnswers = question.correctAnswers ?? [];

    let correctAnswers: string[];

    if (question.questionType === "multiple-select") {
      correctAnswers = checked
        ? [...currentAnswers, optionText]
        : currentAnswers.filter((answer) => answer !== optionText);
    } else {
      correctAnswers = checked ? [optionText] : [];
    }

    updateQuestion(questionIndex, {
      ...question,
      correctAnswers,
    });
  }

  function addOption(questionIndex: number) {
    const question = questions[questionIndex];

    if (question.options.length >= 6) return;

    updateQuestion(questionIndex, {
      ...question,
      options: [...question.options, { text: "" }],
    });
  }

  function removeOption(
    questionIndex: number,
    optionIndex: number
  ) {
    const question = questions[questionIndex];
    const removedText = question.options[optionIndex].text;

    const options = question.options.filter(
      (_, index) => index !== optionIndex
    );

    const correctAnswers = (question.correctAnswers ?? []).filter(
      (answer) => answer !== removedText
    );

    updateQuestion(questionIndex, {
      ...question,
      options,
      correctAnswers,
    });
  }

  function updateDifficulty(
    index: number,
    difficulty: AssessmentDifficulty
  ) {
    updateQuestion(index, {
      ...questions[index],
      difficulty,
    });
  }

  return (
    <section className="space-y-5">
      {/* Add question buttons */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">
          Add questions
        </h3>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => addQuestion("mcq")}
            className={buttonClass}
          >
            + MCQ
          </button>

          <button
            type="button"
            onClick={() => addQuestion("multiple-select")}
            className={buttonClass}
          >
            + Multiple select
          </button>

          <button
            type="button"
            onClick={() => addQuestion("true-false")}
            className={buttonClass}
          >
            + True / False
          </button>

          <button
            type="button"
            onClick={() => addQuestion("descriptive")}
            className={buttonClass}
          >
            + Descriptive
          </button>

          <button
            type="button"
            onClick={() => addQuestion("coding")}
            className={buttonClass}
          >
            + Coding
          </button>
        </div>
      </div>

      {/* Question list */}
      <AnimatePresence mode="popLayout">
        {questions.map((question, index) => {
          const isObjective =
            question.questionType === "mcq" ||
            question.questionType === "multiple-select" ||
            question.questionType === "true-false";

          return (
            <motion.div
              key={question._id ?? `question-${index}`}
              layout
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 rounded-xl border border-border bg-card p-5"
            >
              {/* Question heading */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-foreground">
                    Question {index + 1}
                  </h3>

                  <p className="mt-1 text-xs capitalize text-primary">
                    {question.questionType.replace("-", " ")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeQuestion(index)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10"
                >
                  Remove question
                </button>
              </div>

              {/* Question text */}
              <label className="block text-sm font-medium text-foreground">
                Question text

                <textarea
                  value={question.question}
                  onChange={(event) =>
                    updateQuestion(index, {
                      ...question,
                      question: event.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Enter your question..."
                  className={inputClass}
                />
              </label>

              {/* Marks and difficulty */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-foreground">
                  Marks

                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={question.marks}
                    onChange={(event) =>
                      updateQuestion(index, {
                        ...question,
                        marks: Number(event.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </label>

                <label className="block text-sm font-medium text-foreground">
                  Difficulty

                  <select
                    value={question.difficulty ?? "medium"}
                    onChange={(event) =>
                      updateDifficulty(
                        index,
                        event.target.value as AssessmentDifficulty
                      )
                    }
                    className={inputClass}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </label>
              </div>

              {/* Objective question options */}
              {isObjective && (
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-foreground">
                      Answer options
                    </h4>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {question.questionType === "multiple-select"
                        ? "Select all correct answers."
                        : "Select the correct answer."}
                    </p>
                  </div>

                  {question.options.map((option, optionIndex) => {
                    const isCorrect = (
                      question.correctAnswers ?? []
                    ).includes(option.text);

                    return (
                      <div
                        key={optionIndex}
                        className="flex items-center gap-3"
                      >
                        <input
                          type={
                            question.questionType === "multiple-select"
                              ? "checkbox"
                              : "radio"
                          }
                          name={`correct-answer-${index}`}
                          checked={isCorrect}
                          onChange={(event) =>
                            toggleCorrectAnswer(
                              index,
                              option.text,
                              event.target.checked
                            )
                          }
                          disabled={!option.text.trim()}
                          aria-label={`Mark option ${optionIndex + 1} as correct`}
                          className="h-4 w-4 accent-primary"
                        />

                        <input
                          value={option.text}
                          disabled={
                            question.questionType === "true-false"
                          }
                          onChange={(event) =>
                            updateOption(
                              index,
                              optionIndex,
                              event.target.value
                            )
                          }
                          placeholder={`Option ${optionIndex + 1}`}
                          className="flex-1 rounded-lg border border-border bg-background p-2 text-sm text-foreground outline-none focus:border-primary disabled:opacity-60"
                        />

                        {question.questionType !== "true-false" &&
                          question.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeOption(index, optionIndex)
                              }
                              className="text-sm text-destructive hover:underline"
                            >
                              Remove
                            </button>
                          )}
                      </div>
                    );
                  })}

                  {question.questionType !== "true-false" && (
                    <button
                      type="button"
                      disabled={question.options.length >= 6}
                      onClick={() => addOption(index)}
                      className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
                    >
                      + Add option
                    </button>
                  )}
                </div>
              )}

              {/* Explanation */}
              <label className="block text-sm font-medium text-foreground">
                Explanation (optional)

                <textarea
                  value={question.explanation ?? ""}
                  onChange={(event) =>
                    updateQuestion(index, {
                      ...question,
                      explanation: event.target.value,
                    })
                  }
                  rows={2}
                  placeholder="Explain the correct answer..."
                  className={inputClass}
                />
              </label>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Empty state */}
      {questions.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="font-medium text-foreground">
            No questions added yet.
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Choose a question type above to start creating your assessment.
          </p>
        </div>
      )}
    </section>
  );
}
