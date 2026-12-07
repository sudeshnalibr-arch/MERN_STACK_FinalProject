
import { z } from "zod";

export const applicationSchema = z.object({
  resumeId: z
    .string()
    .min(1, "Please select a resume"),

  coverLetter: z
    .string()
    .max(
      5000,
      "Cover letter cannot exceed 5000 characters"
    )
    .optional()
    .or(z.literal("")),
});

export type ApplicationFormInput = z.input<
  typeof applicationSchema
>;

export type ApplicationFormValues = z.output<
  typeof applicationSchema
>;
