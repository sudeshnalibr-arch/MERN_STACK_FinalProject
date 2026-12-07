import { z } from "zod";

export const jobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Job title must contain at least 3 characters")
    .max(120, "Job title cannot exceed 120 characters"),

  description: z
    .string()
    .trim()
    .min(30, "Description must contain at least 30 characters")
    .max(10000, "Description is too long"),

  company: z.string().trim().min(2, "Company name is required").max(120),

  location: z.string().trim().min(2, "Location is required").max(150),

  employmentType: z.enum([
    "full-time",
    "part-time",
    "contract",
    "internship",
    "remote",
  ]),

  workplaceType: z.enum(["onsite", "remote", "hybrid"]),

  experienceLevel: z.enum(["entry", "junior", "mid", "senior", "lead"]),

  salary: z
    .object({
      min: z.coerce.number().min(0).optional(),
      max: z.coerce.number().min(0).optional(),
      currency: z.string().min(1).default("INR"),
    })
    .refine(
      (data) =>
        data.min === undefined ||
        data.max === undefined ||
        data.max >= data.min,
      {
        message: "Maximum salary must be greater than minimum salary",
        path: ["max"],
      },
    ),

  experience: z
    .object({
      min: z.coerce.number().int().min(0).max(60),
      max: z.coerce.number().int().min(0).max(60).optional(),
    })
    .refine((data) => data.max === undefined || data.max >= data.min, {
      message: "Maximum experience cannot be less than minimum experience",
      path: ["max"],
    }),

  skills: z
    .array(z.string().trim().min(1, "Skill cannot be empty"))
    .min(1, "Add at least one required skill")
    .max(50, "You can add up to 50 skills"),

  requirements: z
    .array(z.string().trim().min(1, "Requirement cannot be empty"))
    .min(1, "Add at least one job requirement"),

  responsibilities: z
    .array(z.string().trim().min(1, "Responsibility cannot be empty"))
    .min(1, "Add at least one job responsibility"),

  openings: z.coerce
    .number()
    .int()
    .min(1, "At least one opening is required")
    .max(1000),

  applicationDeadline: z.string().optional(),

  status: z.enum(["draft", "published", "closed"]),
});

export type JobFormInput = z.input<typeof jobSchema>;
export type JobFormValues = z.output<typeof jobSchema>;
