
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";

import useResumes from "../hooks/useResumes";

import type { Resume } from "../resume.types";

import ResumeCard from "./ResumeCard";
import ResumeDetails from "./ResumeDetails";

export default function ResumeList() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useResumes();

  const [selectedResume, setSelectedResume] =
    useState<Resume | null>(null);

  // Loading state

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Loading your resumes...
        </p>
      </div>
    );
  }

  // Error state

  if (isError) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Unable to load resumes."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          Try Again
        </button>
      </div>
    );
  }

  const resumes = data?.resumes ?? [];

  // Correct location of total count

  const totalResumes =
    data?.pagination?.total ?? resumes.length;

  return (
    <section className="space-y-5">
      {/* Header */}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            My Resumes
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your uploaded and builder-created resumes.
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
          {totalResumes} Resumes
        </span>
      </div>

      {/* Empty state */}

      {resumes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <FileText className="h-7 w-7 text-primary" />
          </div>

          <h3 className="font-semibold text-foreground">
            No resumes found
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Upload a resume or create one using the Resume Builder.
          </p>
        </div>
      ) : (
        /* Resume cards */

        <div className="grid gap-4 md:grid-cols-2">
          {resumes.map((resume) => (
            <motion.div
              key={resume._id}
              layout
            >
              <ResumeCard
                resume={resume}
                onView={setSelectedResume}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Resume details modal */}

      <ResumeDetails
        resume={selectedResume}
        onClose={() => setSelectedResume(null)}
      />
    </section>
  );
}
