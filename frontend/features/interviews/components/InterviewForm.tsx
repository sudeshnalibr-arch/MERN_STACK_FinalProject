"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { interviewSchema, type InterviewFormValues } from "../interview.schema";

import { useCreateInterview } from "../hooks/useCreateInterview";
import { useApplications } from "@/features/applications/hooks/useApplications";
import useUsers from "@/features/users/hooks/useUsers";

const interviewTypes = [
  { value: "technical", label: "Technical" },
  { value: "hr", label: "HR" },
  { value: "behavioral", label: "Behavioral" },
  { value: "coding", label: "Coding" },
  { value: "managerial", label: "Managerial" },
  { value: "final", label: "Final" },
] as const;

interface InterviewFormProps {
  onSuccess?: () => void;
}

export default function InterviewForm({ onSuccess }: InterviewFormProps) {
  const createInterviewMutation = useCreateInterview();

  const {
    data: applicationsData,
    isLoading: applicationsLoading,
    isError: applicationsError,
  } = useApplications({ limit: 50 });

  const {
    data: usersData,
    isLoading: interviewersLoading,
    isError: interviewersError,
  } = useUsers({
    role: "interviewer",
    limit: 50,
  });

  const applications = useMemo(
    () =>
      (applicationsData?.applications ?? []).filter(
        (application) =>
          application.status !== "rejected" &&
          application.status !== "withdrawn",
      ),
    [applicationsData],
  );

  const interviewers = usersData?.users ?? [];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<InterviewFormValues>({
    resolver: zodResolver(interviewSchema),
    defaultValues: {
      applicationId: "",
      interviewerId: "",
      title: "",
      interviewType: "technical",
      scheduledAt: "",
      duration: 30,
      meetingLink: "",
      notes: "",
    },
  });

  const selectedApplicationId = watch("applicationId");

  const selectedApplication = applications.find(
    (application) => application._id === selectedApplicationId,
  );

  function onSubmit(values: InterviewFormValues) {
    createInterviewMutation.mutate(
      {
        ...values,
        scheduledAt: new Date(values.scheduledAt).toISOString(),
        meetingLink: values.meetingLink?.trim() ?? "",
        notes: values.notes?.trim() ?? "",
      },
      {
        onSuccess: () => {
          reset();
          onSuccess?.();
        },
      },
    );
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  const labelClass = "text-sm font-medium text-foreground";

  return (
    <motion.form
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div>
        <label className={labelClass}>Select application</label>

        <select {...register("applicationId")} className={inputClass}>
          <option value="">Choose an application</option>

          {applications.map((application) => {
            const candidate = application.candidate;
            const job = application.job;

            return (
              <option key={application._id} value={application._id}>
                {candidate?.name ?? "Candidate"} — {job?.title ?? "Job"} (
                {application.status})
              </option>
            );
          })}
        </select>

        {errors.applicationId && (
          <p className="mt-1 text-sm text-red-500">
            {errors.applicationId.message}
          </p>
        )}

        {applicationsLoading && (
          <p className="mt-1 text-xs text-muted-foreground">
            Loading applications...
          </p>
        )}

        {applicationsError && (
          <p className="mt-1 text-sm text-red-500">
            Unable to load applications.
          </p>
        )}

        {!applicationsLoading && !applications.length && (
          <p className="mt-1 text-sm text-muted-foreground">
            No eligible applications found.
          </p>
        )}
      </div>

      {selectedApplication && (
        <div className="rounded-lg border border-border bg-background p-4">
          <p className="mb-2 text-sm font-semibold text-foreground">
            Selected candidate
          </p>

          <p className="text-sm text-foreground">
            {selectedApplication.candidate?.name ??
              "Candidate name unavailable"}
          </p>

          <p className="text-sm text-muted-foreground">
            {selectedApplication.candidate?.email ?? "Email unavailable"}
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            Job: {selectedApplication.job?.title ?? "Job title unavailable"}
          </p>

          <p className="text-sm text-muted-foreground">
            Application status: {selectedApplication.status}
          </p>
        </div>
      )}

      <div>
        <label className={labelClass}>Select interviewer</label>

        <select {...register("interviewerId")} className={inputClass}>
          <option value="">Select an interviewer</option>

          {interviewers.map((interviewer) => (
            <option key={interviewer._id} value={interviewer._id}>
              {interviewer.name} ({interviewer.email})
            </option>
          ))}
        </select>
        {errors.interviewerId && (
          <p className="mt-1 text-sm text-red-500">
            {errors.interviewerId.message}
          </p>
        )}

        {interviewersLoading && (
          <p className="mt-1 text-xs text-muted-foreground">
            Loading interviewers...
          </p>
        )}

        {interviewersError && (
          <p className="mt-1 text-sm text-red-500">
            Unable to load interviewers.
          </p>
        )}
      </div>

      <div>
        <label className={labelClass}>Interview title</label>
        <input
          {...register("title")}
          className={inputClass}
          placeholder="e.g. Senior Node.js Developer Interview"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className={labelClass}>Interview type</label>
        <select {...register("interviewType")} className={inputClass}>
          {interviewTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        {errors.interviewType && (
          <p className="mt-1 text-sm text-red-500">
            {errors.interviewType.message}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Date and time</label>
          <input
            type="datetime-local"
            {...register("scheduledAt")}
            className={inputClass}
          />
          {errors.scheduledAt && (
            <p className="mt-1 text-sm text-red-500">
              {errors.scheduledAt.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Duration (minutes)</label>
          <input
            type="number"
            min={15}
            max={240}
            {...register("duration", { valueAsNumber: true })}
            className={inputClass}
          />
          {errors.duration && (
            <p className="mt-1 text-sm text-red-500">
              {errors.duration.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className={labelClass}>Meeting link</label>
        <input
          {...register("meetingLink")}
          className={inputClass}
          placeholder="https://meet.google.com/..."
        />
        {errors.meetingLink && (
          <p className="mt-1 text-sm text-red-500">
            {errors.meetingLink.message}
          </p>
        )}
      </div>

      <div>
        <label className={labelClass}>Internal notes</label>
        <textarea
          {...register("notes")}
          rows={4}
          className={inputClass}
          placeholder="Add instructions or notes for the interviewer..."
        />
        {errors.notes && (
          <p className="mt-1 text-sm text-red-500">{errors.notes.message}</p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          Internal notes are not visible to candidates.
        </p>
      </div>

      {createInterviewMutation.isError && (
        <p className="text-sm text-red-500">
          {(
            createInterviewMutation.error as {
              response?: { data?: { message?: string } };
            }
          )?.response?.data?.message ??
            "Unable to schedule the interview. Please try again."}
        </p>
      )}

      <button
        type="submit"
        disabled={
          createInterviewMutation.isPending ||
          applicationsLoading ||
          interviewersLoading
        }
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {createInterviewMutation.isPending
          ? "Scheduling..."
          : "Schedule interview"}
      </button>
    </motion.form>
  );
}
