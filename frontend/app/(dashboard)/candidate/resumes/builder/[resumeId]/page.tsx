
"use client";

import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  FileText,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import useResume from "@/features/resumes/hooks/useResume";
import ResumeBuilder from "@/features/resumes/components/ResumeBuilder";

export default function EditResumeBuilderPage() {
  const params = useParams<{ resumeId: string }>();
  const resumeId = params.resumeId;

  const {
    data: resume,
    isLoading,
    isError,
    refetch,
  } = useResume(resumeId);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Loading your resume...
        </p>
      </div>
    );
  }

  // Error state
  if (isError || !resume) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 rounded-2xl bg-destructive/10 p-4">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>

        <h2 className="text-lg font-semibold text-foreground">
          Unable to load resume
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          We couldn't find this resume. Please check whether it still exists
          and try again.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>

          <Link
            href="/candidate/resumes"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to resumes
          </Link>
        </div>
      </div>
    );
  }

  // Only builder resumes can be edited through ResumeBuilder
  if (resume.source !== "builder") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 rounded-2xl bg-primary/10 p-4">
          <FileText className="h-8 w-8 text-primary" />
        </div>

        <h2 className="text-lg font-semibold text-foreground">
          This is an uploaded resume
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Uploaded resumes cannot be edited using the Resume Builder.
          You can create a new resume using the builder instead.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/candidate/resumes/builder"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Create a resume
          </Link>

          <Link
            href="/candidate/resumes"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to resumes
          </Link>
        </div>
      </div>
    );
  }

  // Builder resume must have saved builder data
  if (!resume.builderData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="mb-4 h-8 w-8 text-destructive" />

        <h2 className="text-lg font-semibold text-foreground">
          Resume data is unavailable
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          The saved builder information could not be found for this resume.
        </p>

        <Link
          href="/candidate/resumes"
          className="mt-6 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
        >
          Back to resumes
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl py-4">
      <div className="mb-6">
        <Link
          href="/candidate/resumes"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my resumes
        </Link>
      </div>

      <ResumeBuilder
        resumeId={resume._id}
        initialResume={resume}
      />
    </div>
  );
}
