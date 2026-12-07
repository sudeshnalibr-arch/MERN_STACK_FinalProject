
import { z } from "zod";

const educationSchema = z.object({
  degree: z.string().trim().min(1, "Degree is required"),
  institution: z.string().trim().min(1, "Institution is required"),
  fieldOfStudy: z.string().trim().min(1, "Field of study is required"),
  startYear: z.coerce
    .number()
    .int()
    .min(1950, "Enter a valid start year")
    .max(2100),
  endYear: z.preprocess(
    (value) => value === "" || value === undefined ? undefined : value,
    z.coerce.number().int().min(1950).max(2100).optional()
  ),
}).refine(
  (data) =>
    data.endYear === undefined || data.endYear >= data.startYear,
  {
    message: "End year cannot be earlier than start year",
    path: ["endYear"],
  }
);

const optionalUrl = z.union([
  z.literal(""),
  z.string().url("Enter a valid URL"),
]).optional();

export const candidateProfileSchema = z.object({
  headline: z.string().trim().min(3, "Headline is required").max(120),

  summary: z.string().trim().min(20, "Please write at least 20 characters").max(1000),

  skills: z.array(z.string().trim().min(1)).min(1, "Add at least one skill").max(50),

  experienceYears: z.coerce
    .number()
    .min(0, "Experience cannot be negative")
    .max(60, "Enter a valid experience value"),

  education: z.array(educationSchema).max(20),

  currentLocation: z.string().trim().min(2, "Location is required").max(100),

  preferredJobRoles: z.array(z.string().trim().min(1)).min(1, "Add at least one preferred role").max(20),

  portfolioUrl: optionalUrl,
  linkedInUrl: optionalUrl,
  githubUrl: optionalUrl,
});



export type CandidateProfileFormInput = z.input<
  typeof candidateProfileSchema
>;

export type CandidateProfileFormValues = z.output<
  typeof candidateProfileSchema
>;