"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileText,
  Download,
  Trash2,
  ScanText,
  CalendarDays,
  HardDrive,
  Star,
  Pencil,
} from "lucide-react";

import type { Resume } from "../resume.types";

import useDeleteResume from "../hooks/useDeleteResume";
import ResumeStatus from "./ResumeStatus";

interface ResumeCardProps {
  resume: Resume;
  onView: (resume: Resume) => void;
}

export default function ResumeCard({
  resume,
  onView,
}: ResumeCardProps) {
  const deleteMutation = useDeleteResume();

  const isBuilderResume = resume.source === "builder";

  const formatFileSize = (size: number) => {
    if (!size || size <= 0) return "Not generated";

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${resume.title || resume.fileName}?`
    );

    if (confirmed) {
      deleteMutation.mutate(resume._id);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-primary/10 p-3">
          <FileText className="h-6 w-6 text-primary" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-semibold text-foreground">
              {resume.title || resume.fileName}
            </h3>

            {resume.isDefault && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                <Star className="h-3 w-3" />
                Default
              </span>
            )}
          </div>

          <p className="mt-1 text-xs uppercase text-muted-foreground">
            {isBuilderResume ? "Builder Resume" : "Uploaded Resume"}
            {" · "}
            {resume.fileType}
          </p>

          {resume.fileName && (
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {resume.fileName}
            </p>
          )}
        </div>
      </div>

      <div className="my-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <HardDrive className="h-3.5 w-3.5" />
          {formatFileSize(resume.fileSize)}
        </span>

        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(resume.createdAt)}
        </span>
      </div>

      {!isBuilderResume && (
        <div className="mb-4">
          <ResumeStatus
            parsedAt={resume.parsedAt ?? undefined}
            isParsing={false}
          />
        </div>
      )}

      {resume.skills?.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {resume.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-foreground"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        <button
          type="button"
          onClick={() => onView(resume)}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/20"
        >
          <ScanText className="h-3.5 w-3.5" />
          Details
        </button>

        {isBuilderResume && (
          <Link
            href={`/candidate/resumes/builder/${resume._id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
        )}

        {resume.fileUrl ? (
          <a
            href={resume.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            <Download className="h-3.5 w-3.5" />
            View File
          </a>
        ) : isBuilderResume ? (
          <span className="inline-flex items-center rounded-full border border-border px-3 py-2 text-xs text-muted-foreground">
            PDF available through Details
          </span>
        ) : null}

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteMutation.isPending}
          aria-label={`Delete ${resume.title || resume.fileName}`}
          className="ml-auto rounded-full p-2 text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {deleteMutation.isError && (
        <p className="mt-3 text-xs text-destructive">
          Unable to delete this resume. Please try again.
        </p>
      )}
    </motion.article>
  );
}