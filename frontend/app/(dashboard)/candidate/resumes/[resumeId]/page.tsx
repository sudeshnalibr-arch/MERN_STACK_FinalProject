
"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { ArrowLeft, FileText, Loader2, RefreshCw } from "lucide-react";

import useResume from "@/features/resumes/hooks/useResume";
import ResumeDetails from "@/features/resumes/components/ResumeDetails";

export default function ResumeDetailsPage() {
  const params = useParams<{ resumeId: string }>();
  const router = useRouter();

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
          Loading resume details...
        </p>
      </div>
    );
  }

  // Error state
  if (isError || !resume) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 rounded-2xl bg-destructive/10 p-4">
          <FileText className="h-8 w-8 text-destructive" />
        </div>

        <h2 className="text-lg font-semibold text-foreground">
          Resume not found
        </h2>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          We couldn't load this resume. It may have been deleted, or you may
          not have permission to access it.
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

  return (
    <div className="min-h-[70vh]">
      <div className="mb-5">
        <Link
          href="/candidate/resumes"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my resumes
        </Link>
      </div>

      <ResumeDetails
        resume={resume}
        onClose={() => router.push("/candidate/resumes")}
      />
    </div>
  );
}
