
import { z } from "zod";

export const aiInterviewSchema = z.object({
  jobRole: z.string().min(2, "Enter a job role"),

  experienceLevel: z.string().min(1, "Select experience level"),

  interviewType: z.enum([
    "technical",
    "behavioral",
    "mixed",
  ]),

  difficulty: z.enum([
    "beginner",
    "intermediate",
    "advanced",
  ]),

  duration: z.number().min(5).max(120),

  skills: z.array(z.string()).min(1, "Add at least one skill"),
});

export const aiAnswerSchema = z.object({
  answer: z.string().min(5, "Please enter a meaningful answer"),
});

export type AIInterviewFormValues = z.infer<
  typeof aiInterviewSchema
>;

export type AIAnswerFormValues = z.infer<
  typeof aiAnswerSchema
>;
