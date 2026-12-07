"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useCreateMockInterview } from "../hooks/useCreateMockInterview";

import {
  mockInterviewSchema,
  type MockInterviewFormValues,
} from "../mock-interview.schema";

export default function MockInterviewForm() {
  const router = useRouter();
  const createMutation = useCreateMockInterview();

  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MockInterviewFormValues>({
    resolver: zodResolver(mockInterviewSchema),
    defaultValues: {
      role: "",
      experienceLevel: "fresher",
      difficulty: "medium",
      questionType: "mixed",
      totalQuestions: 5,
    },
  });

  const onSubmit = async (values: MockInterviewFormValues) => {
    setSubmitError("");

    try {
      const session = await createMutation.mutateAsync(values);

      router.push(`/candidate/mock-interviews/${session._id}`);
    } catch {
      setSubmitError("Unable to create the mock interview. Please try again.");
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-2xl space-y-6 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Set Up Your Mock Interview
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose your target role and interview preferences.
        </p>
      </div>

      {/* Role */}
      <div className="space-y-2">
        <label htmlFor="role" className="text-sm font-medium text-foreground">
          Job Role
        </label>

        <input
          id="role"
          type="text"
          placeholder="e.g. Node.js Developer"
          {...register("role")}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-primary"
        />

        {errors.role && (
          <p className="text-sm text-destructive">{errors.role.message}</p>
        )}
      </div>

      {/* Experience Level */}
      <div className="space-y-2">
        <label
          htmlFor="experienceLevel"
          className="text-sm font-medium text-foreground"
        >
          Experience Level
        </label>

        <select
          id="experienceLevel"
          {...register("experienceLevel")}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-primary"
        >
          <option value="fresher">Fresher</option>
          <option value="junior">Junior</option>
          <option value="mid">Mid Level</option>
          <option value="senior">Senior</option>
        </select>

        {errors.experienceLevel && (
          <p className="text-sm text-destructive">
            {errors.experienceLevel.message}
          </p>
        )}
      </div>

      {/* Difficulty */}
      <div className="space-y-2">
        <label
          htmlFor="difficulty"
          className="text-sm font-medium text-foreground"
        >
          Difficulty
        </label>

        <select
          id="difficulty"
          {...register("difficulty")}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-primary"
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        {errors.difficulty && (
          <p className="text-sm text-destructive">
            {errors.difficulty.message}
          </p>
        )}
      </div>

      {/* Question Type */}
      <div className="space-y-2">
        <label
          htmlFor="questionType"
          className="text-sm font-medium text-foreground"
        >
          Question Type
        </label>

        <select
          id="questionType"
          {...register("questionType")}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-primary"
        >
          <option value="technical">Technical</option>
          <option value="behavioral">Behavioral</option>
          <option value="mixed">Mixed</option>
        </select>

        {errors.questionType && (
          <p className="text-sm text-destructive">
            {errors.questionType.message}
          </p>
        )}
      </div>

      {/* Total Questions */}
      <div className="space-y-2">
        <label
          htmlFor="totalQuestions"
          className="text-sm font-medium text-foreground"
        >
          Number of Questions
        </label>

        <input
          id="totalQuestions"
          type="number"
          min={3}
          max={20}
          {...register("totalQuestions", {
            valueAsNumber: true,
          })}
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-primary"
        />

        <p className="text-xs text-muted-foreground">
          Select between 3 and 20 questions.
        </p>

        {errors.totalQuestions && (
          <p className="text-sm text-destructive">
            {errors.totalQuestions.message}
          </p>
        )}
      </div>

      {/* API Error */}
      {submitError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={createMutation.isPending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {createMutation.isPending ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Creating Interview...
          </>
        ) : (
          "Create Mock Interview"
        )}
      </button>
    </motion.form>
  );
}
