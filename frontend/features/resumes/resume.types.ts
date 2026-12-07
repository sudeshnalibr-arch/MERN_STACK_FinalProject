
import type { ResumeBuilderData } from "./types/resume-builder.types";

export type ResumeFormat = "pdf" | "doc" | "docx";

export type ResumeSource = "upload" | "builder";

export interface Resume {
  _id: string;
  userId: string;

  title: string;
  source: ResumeSource;

  fileName: string;
  fileUrl: string | null;
  publicId: string | null;

  fileType: ResumeFormat;
  fileSize: number;

  extractedText?: string;
  skills: string[];
  parsedAt?: string | null;

  isDefault: boolean;

  builderData?: ResumeBuilderData;

  createdAt: string;
  updatedAt: string;
}

export interface ResumeResponse {
  success: boolean;
  message: string;
  data: Resume;
}

export interface ResumeListResponse {
  success: boolean;
  message: string;
  resumes: Resume[];

  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ResumeMessageResponse {
  success: boolean;
  message: string;
}
