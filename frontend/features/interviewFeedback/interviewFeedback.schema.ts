
import { z } from "zod";

const scoreSchema = z
  .number()
  .min(0, "Score cannot be less than 0")
  .max(10, "Score cannot be greater than 10");

export const feedbackScoresSchema = z.object({
  technicalSkills: scoreSchema,
  communicationSkills: scoreSchema,
  problemSolving: scoreSchema,
  confidence: scoreSchema,
});

export const internalEvaluationSchema = z.object({
  hiringRecommendation: z
    .enum(["strong-hire", "hire", "hold", "reject"])
    .optional(),

  recruiterNotes: z
    .string()
    .max(3000, "Recruiter notes cannot exceed 3000 characters")
    .optional(),

  internalComments: z
    .string()
    .max(3000, "Internal comments cannot exceed 3000 characters")
    .optional(),
});

export const feedbackSchema = z.object({
  interviewId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid interview ID"),

  scores: feedbackScoresSchema,

  strengths: z
    .string()
    .max(3000, "Strengths cannot exceed 3000 characters"),

  weaknesses: z
    .string()
    .max(3000, "Weaknesses cannot exceed 3000 characters"),

  improvementSuggestions: z
    .string()
    .max(3000, "Suggestions cannot exceed 3000 characters"),

  internalEvaluation: internalEvaluationSchema.optional(),
});

export const updateFeedbackSchema = z.object({
  scores: feedbackScoresSchema.partial().optional(),

  strengths: z.string().max(3000).optional(),

  weaknesses: z.string().max(3000).optional(),

  improvementSuggestions: z.string().max(3000).optional(),

  internalEvaluation: internalEvaluationSchema.partial().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "Please provide at least one field to update",
  }
);

export type FeedbackFormSchema = z.infer<typeof feedbackSchema>;

export type UpdateFeedbackSchema = z.infer<
  typeof updateFeedbackSchema
>;
