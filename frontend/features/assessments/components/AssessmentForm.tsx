"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  assessmentSchema,
  type AssessmentFormInput,
  type AssessmentFormValues,
  type AssessmentQuestion,
} from "../assessment.schema";

import type { Assessment, AssessmentFormData } from "../assessment.types";

import QuestionEditor from "./QuestionEditor";

interface AssessmentFormProps {
  assessment?: Assessment;
  onSubmit: (values: AssessmentFormData) => void;
  isSubmitting?: boolean;
}

const emptyValues: AssessmentFormInput = {
  title: "",
  description: "",
  category: "technical",
  difficulty: "medium",
  duration: 30,
  passingMarks: 0,
  isPublished: false,
  startDate: null,
  endDate: null,
  questions: [],
};

export default function AssessmentForm({
  assessment,
  onSubmit,
  isSubmitting = false,
}: AssessmentFormProps) {
  const form = useForm<AssessmentFormInput, unknown, AssessmentFormValues>({
    resolver: zodResolver(assessmentSchema),
    defaultValues: emptyValues,
  });

  const {
    control,
    register,
    reset,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;

  // Watch questions to update the question count and total marks.
  const questions = (useWatch({
    control,
    name: "questions",
  }) ?? []) as AssessmentQuestion[];

  // Load existing assessment when editing.
  useEffect(() => {
    if (!assessment) {
      reset(emptyValues);
      return;
    }

    const existingQuestions = (assessment.questions ?? []).map(
      (question, index) => ({
        question: question.question,
        questionType: question.questionType,
        options: question.options ?? [],
        correctAnswers: question.correctAnswers ?? [],
        explanation: question.explanation ?? "",
        marks: question.marks,
        difficulty: question.difficulty ?? "medium",
        order: question.order ?? index + 1,
      }),
    );

    reset({
      title: assessment.title,
      description: assessment.description,
      category: assessment.category,
      difficulty: assessment.difficulty,
      duration: assessment.duration,
      passingMarks: assessment.passingMarks,
      isPublished: assessment.isPublished,
      startDate: assessment.startDate ?? null,
      endDate: assessment.endDate ?? null,
      questions: existingQuestions,
    });
  }, [assessment, reset]);

  // Update questions from QuestionEditor.
  function handleQuestionsChange(nextQuestions: AssessmentQuestion[]) {
    setValue("questions", nextQuestions, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  // Calculate total marks.
  const totalMarks = questions.reduce(
    (total, question) => total + (Number(question.marks) || 0),
    0,
  );

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-background p-3 text-foreground outline-none transition focus:border-primary";

  const labelClass = "block text-sm font-medium text-foreground";

  return (
    <form
      onSubmit={handleSubmit((values) =>
        onSubmit(values as AssessmentFormData),
      )}
      className="space-y-6"
    >
      {/* Assessment information */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5 rounded-xl border border-border bg-card p-5"
      >
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Assessment information
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the basic details and configuration of your assessment.
          </p>
        </div>

        {/* Title */}
        <label className={labelClass}>
          Title
          <input
            {...register("title")}
            className={inputClass}
            placeholder="e.g. Node.js Technical Assessment"
          />
          {errors.title && (
            <span className="mt-1 block text-sm text-red-600">
              {errors.title.message}
            </span>
          )}
        </label>

        {/* Description */}
        <label className={labelClass}>
          Description
          <textarea
            {...register("description")}
            rows={3}
            className={inputClass}
            placeholder="Describe the purpose of this assessment..."
          />
          {errors.description && (
            <span className="mt-1 block text-sm text-red-600">
              {errors.description.message}
            </span>
          )}
        </label>

        {/* Category and difficulty */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Category
            <select {...register("category")} className={inputClass}>
              <option value="technical">Technical</option>
              <option value="aptitude">Aptitude</option>
              <option value="coding">Coding</option>
              <option value="communication">Communication</option>
              <option value="general">General</option>
            </select>
            {errors.category && (
              <span className="mt-1 block text-sm text-red-600">
                {errors.category.message}
              </span>
            )}
          </label>

          <label className={labelClass}>
            Difficulty
            <select {...register("difficulty")} className={inputClass}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            {errors.difficulty && (
              <span className="mt-1 block text-sm text-red-600">
                {errors.difficulty.message}
              </span>
            )}
          </label>

          {/* Duration */}
          <label className={labelClass}>
            Duration (minutes)
            <input
              type="number"
              min={1}
              max={300}
              {...register("duration", { valueAsNumber: true })}
              className={inputClass}
            />
            {errors.duration && (
              <span className="mt-1 block text-sm text-red-600">
                {errors.duration.message}
              </span>
            )}
          </label>

          {/* Passing marks */}
          <label className={labelClass}>
            Passing marks
            <input
              type="number"
              min={0}
              step="0.5"
              {...register("passingMarks", { valueAsNumber: true })}
              className={inputClass}
            />
            {errors.passingMarks && (
              <span className="mt-1 block text-sm text-red-600">
                {errors.passingMarks.message}
              </span>
            )}
          </label>
        </div>

        {/* Assessment schedule */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Start date (optional)
            <input
              type="datetime-local"
              {...register("startDate")}
              className={inputClass}
            />
            {errors.startDate && (
              <span className="mt-1 block text-sm text-red-600">
                {errors.startDate.message}
              </span>
            )}
          </label>

          <label className={labelClass}>
            End date (optional)
            <input
              type="datetime-local"
              {...register("endDate")}
              className={inputClass}
            />
            {errors.endDate && (
              <span className="mt-1 block text-sm text-red-600">
                {errors.endDate.message}
              </span>
            )}
          </label>
        </div>

        {/* Publish assessment */}
        <label className="flex items-center gap-3 rounded-lg border border-border p-3">
          <input
            type="checkbox"
            {...register("isPublished")}
            className="h-4 w-4 accent-primary"
          />

          <span>
            <span className="block text-sm font-medium text-foreground">
              Publish assessment
            </span>
            <span className="block text-xs text-muted-foreground">
              Published assessments become available to candidates according to
              their scheduled dates.
            </span>
          </span>
        </label>
      </motion.section>

      {/* Questions */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="space-y-4 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add questions and configure their marks.
            </p>
          </div>

          <div className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
            {questions.length} questions · {totalMarks} marks
          </div>
        </div>

        <QuestionEditor
          questions={questions}
          onChange={handleQuestionsChange}
        />

        {errors.questions && (
          <p className="text-sm text-red-600">{errors.questions.message}</p>
        )}
      </motion.section>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : assessment
              ? "Update assessment"
              : "Create assessment"}
        </button>
      </div>
    </form>
  );
}
