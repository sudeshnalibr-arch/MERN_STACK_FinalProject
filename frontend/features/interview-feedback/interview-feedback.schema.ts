import { z } from "zod";

const skillRatingSchema = z.object({
  skill: z.string().min(1, "Skill is required"),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

export const interviewFeedbackSchema = z.object({
  roundId: z.string().optional(),

  overallRating: z.number().min(1).max(5),

  technicalRating: z.number().min(1).max(5),

  communicationRating: z.number().min(1).max(5),

  problemSolvingRating: z.number().min(1).max(5),

  skillRatings: z.array(skillRatingSchema),

  strengths: z.array(z.string()).min(1, "Add at least one strength"),

  weaknesses: z.array(z.string()),

  comments: z.string().min(10, "Please provide detailed comments"),

  recommendations: z.string().min(5, "Add recommendations"),
});

export type InterviewFeedbackFormValues = z.infer<
  typeof interviewFeedbackSchema
>;