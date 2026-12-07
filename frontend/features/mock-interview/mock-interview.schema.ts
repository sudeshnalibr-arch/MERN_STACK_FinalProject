
import { z } from "zod";

export const mockInterviewSchema = z.object({
  role: z
    .string()
    .trim()
    .min(2, "Please enter a role")
    .max(100, "Role cannot exceed 100 characters"),

  experienceLevel: z.enum(
    ["fresher", "junior", "mid", "senior"],
    {
      message: "Please select your experience level",
    }
  ),

  difficulty: z.enum(
    ["easy", "medium", "hard"],
    {
      message: "Please select the difficulty",
    }
  ),

  questionType: z.enum(
    ["technical", "behavioral", "mixed"],
    {
      message: "Please select a question type",
    }
  ),

  totalQuestions: z
    .number()
    .int("Number of questions must be a whole number")
    .min(3, "At least 3 questions are required")
    .max(20, "You can select a maximum of 20 questions"),
});

export type MockInterviewFormValues = z.infer<
  typeof mockInterviewSchema
>;
