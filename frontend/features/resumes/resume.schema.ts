import { z } from "zod";

export const MAX_RESUME_SIZE = 5 * 1024 * 1024;

export const ALLOWED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const resumeFileSchema = z
  .custom<File>(
    (file) =>
      typeof File !== "undefined" &&
      file instanceof File,
    "Please select a resume file"
  )
  .refine(
    (file) => file.size <= MAX_RESUME_SIZE,
    "Resume size must not exceed 5 MB"
  )
  .refine(
    (file) => ALLOWED_RESUME_TYPES.includes(file.type),
    "Only PDF, DOC and DOCX files are allowed"
  );

export function validateResumeFile(file: File): string | null {
  const result = resumeFileSchema.safeParse(file);

  if (!result.success) {
    return result.error.issues[0]?.message ?? "Invalid resume file";
  }

  return null;
}