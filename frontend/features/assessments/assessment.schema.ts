
import { z } from "zod";
import type {
  AssessmentQuestion,
  AssessmentCategory,
  AssessmentDifficulty,
  QuestionType,
} from "./assessment.types";

// --------------------------------------------------
// Option Schema
// --------------------------------------------------

const optionSchema = z.object({
  text: z.string().trim().min(1, "Option cannot be empty"),
});

// --------------------------------------------------
// Question Schema
// --------------------------------------------------

export const questionSchema = z
  .object({
    question: z
      .string()
      .trim()
      .min(5, "Question must contain at least 5 characters"),

    questionType: z.enum([
      "mcq",
      "multiple-select",
      "true-false",
      "descriptive",
      "coding",
    ]),

    options: z.array(optionSchema).default([]),

    correctAnswers: z.array(z.string()).default([]),

    explanation: z.string().optional(),

    marks: z.number().min(0.5, "Minimum 0.5 marks required"),

    difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),

    order: z.number().int().min(1),
  })
  .superRefine((question, ctx) => {
    const objectiveTypes: QuestionType[] = [
      "mcq",
      "multiple-select",
      "true-false",
    ];

    // Objective question validation
    if (objectiveTypes.includes(question.questionType)) {
      if (question.options.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["options"],
          message: "At least two options are required",
        });
      }

      if (question.correctAnswers.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["correctAnswers"],
          message: "Select at least one correct answer",
        });
      }

      const optionTexts = question.options.map((option) =>
        option.text.trim()
      );

      // Every correct answer must match an available option
      if (
        question.correctAnswers.some(
          (answer) => !optionTexts.includes(answer.trim())
        )
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["correctAnswers"],
          message: "Correct answers must match the available options",
        });
      }
    }

    // True/False questions must have exactly two options
    if (question.questionType === "true-false") {
      const optionTexts = question.options.map((option) =>
        option.text.trim().toLowerCase()
      );

      if (
        optionTexts.length !== 2 ||
        !optionTexts.includes("true") ||
        !optionTexts.includes("false")
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["options"],
          message: "True/False questions must have True and False options",
        });
      }
    }
  });

// --------------------------------------------------
// Assessment Schema
// --------------------------------------------------

export const assessmentSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must contain at least 3 characters")
      .max(150, "Title cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .min(10, "Description must contain at least 10 characters"),

    category: z.enum([
      "technical",
      "aptitude",
      "coding",
      "communication",
      "general",
    ]),

    difficulty: z.enum(["easy", "medium", "hard"]),

    duration: z
      .number()
      .int()
      .min(1, "Duration must be at least 1 minute")
      .max(300, "Duration cannot exceed 300 minutes"),

    passingMarks: z
      .number()
      .min(0, "Passing marks cannot be negative"),

    isPublished: z.boolean().default(false),

    startDate: z.string().nullable().optional(),

    endDate: z.string().nullable().optional(),

    questions: z
      .array(questionSchema)
      .min(1, "At least one question is required"),
  })
  .superRefine((values, ctx) => {
    // Calculate total marks from questions
    const totalMarks = values.questions.reduce(
      (total, question) => total + question.marks,
      0
    );

    // Passing marks cannot exceed total marks
    if (values.passingMarks > totalMarks) {
      ctx.addIssue({
        code: "custom",
        path: ["passingMarks"],
        message: "Passing marks cannot exceed total marks",
      });
    }

    // Validate assessment dates
    if (values.startDate && values.endDate) {
      const startDate = new Date(values.startDate);
      const endDate = new Date(values.endDate);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["startDate"],
          message: "Please provide valid assessment dates",
        });
      } else if (startDate >= endDate) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "End date must be after start date",
        });
      }
    }
  });

// --------------------------------------------------
// TypeScript Types
// --------------------------------------------------

export type AssessmentFormInput = z.input<typeof assessmentSchema>;

export type AssessmentFormValues = z.output<typeof assessmentSchema>;

export type AssessmentQuestionValues =
  AssessmentFormValues["questions"][number];

// Re-export shared types
export type {
  AssessmentQuestion,
  AssessmentCategory,
  AssessmentDifficulty,
};
