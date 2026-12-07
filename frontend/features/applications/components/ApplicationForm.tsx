
"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import { applicationSchema } from "../application.schema";
import type { ApplicationFormInput } from "../application.schema";

import { useApplyForJob } from "../hooks/useApplyForJob";
import useResumes from "@/features/resumes/hooks/useResumes";

interface ApplicationFormProps {
  jobId: string;
}

export default function ApplicationForm({
  jobId,
}: ApplicationFormProps) {
  const router = useRouter();

  const {
    data: resumeData,
    isLoading: resumesLoading,
    isError: resumesError,
  } = useResumes();

  const applyMutation = useApplyForJob();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplicationFormInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      resumeId: "",
      coverLetter: "",
    },
  });

  const resumes = resumeData?.resumes ?? [];

  const onSubmit = (values: ApplicationFormInput) => {
    applyMutation.mutate(
      {
        jobId,
        payload: {
          resumeId: values.resumeId,
          coverLetter: values.coverLetter || undefined,
        },
      },
      {
        onSuccess: () => {
          router.push("/candidate/applications");
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="dashboard-card space-y-5 p-6"
    >
      <div>
        <h2 className="text-xl font-semibold">
          Apply for this job
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Select your resume and add an optional cover letter.
        </p>
      </div>

      <div>
        <label
          htmlFor="resumeId"
          className="mb-2 block text-sm font-medium"
        >
          Select resume
        </label>

        {resumesLoading ? (
          <p className="text-sm text-muted-foreground">
            Loading resumes...
          </p>
        ) : resumesError ? (
          <p className="form-error">
            Unable to load your resumes. Please try again.
          </p>
        ) : resumes.length === 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              You have not added a resume yet. Add one before
              submitting your application.
            </p>

            <Link
              href="/candidate/resumes"
              className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Go to My Resumes
            </Link>
          </div>
        ) : (
          <select
            id="resumeId"
            {...register("resumeId")}
            className="form-input"
          >
            <option value="">Choose a resume</option>

            {resumes.map((resume) => (
              <option key={resume._id} value={resume._id}>
                {resume.title || resume.fileName}
                {resume.source === "builder"
                  ? " (Resume Builder)"
                  : ""}
              </option>
            ))}
          </select>
        )}

        {errors.resumeId && (
          <p className="form-error">
            {errors.resumeId.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="coverLetter"
          className="mb-2 block text-sm font-medium"
        >
          Cover letter (optional)
        </label>

        <textarea
          id="coverLetter"
          {...register("coverLetter")}
          rows={6}
          placeholder="Tell the recruiter why you are suitable for this role..."
          className="form-input"
        />

        {errors.coverLetter && (
          <p className="form-error">
            {errors.coverLetter.message}
          </p>
        )}
      </div>

      {applyMutation.isError && (
        <p className="form-error">
          {applyMutation.error.message ||
            "Unable to submit your application."}
        </p>
      )}

      <button
        type="submit"
        disabled={
          applyMutation.isPending ||
          resumesLoading ||
          resumesError ||
          resumes.length === 0
        }
        className="btn-primary w-full px-5 py-3 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {applyMutation.isPending
          ? "Submitting application..."
          : "Submit application"}
      </button>
    </form>
  );
}
