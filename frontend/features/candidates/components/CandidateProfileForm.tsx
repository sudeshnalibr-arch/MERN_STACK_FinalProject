
"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Briefcase, MapPin, Save, Globe } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  candidateProfileSchema,
   type CandidateProfileFormInput,
  type CandidateProfileFormValues,
} from "../candidate.schema";

import type { CandidateProfile } from "../candidate.types";

import useCreateCandidateProfile from "../hooks/useCreateCandidateProfile";
import useUpdateCandidateProfile from "../hooks/useUpdateCandidateProfile";

import SkillsInput from "./SkillsInput";
import EducationFields from "./EducationFields";

interface CandidateProfileFormProps {
  profile?: CandidateProfile;
}

const defaultValues: CandidateProfileFormValues = {
  headline: "",
  summary: "",
  skills: [],
  experienceYears: 0,
  education: [],
  currentLocation: "",
  preferredJobRoles: [],
  portfolioUrl: "",
  linkedInUrl: "",
  githubUrl: "",
};

export default function CandidateProfileForm({
  profile,
}: CandidateProfileFormProps) {
  const createMutation = useCreateCandidateProfile();
  const updateMutation = useUpdateCandidateProfile();

  const isEditing = Boolean(profile);
  const isPending = createMutation.isPending || updateMutation.isPending;

 const {
  register,
  control,
  handleSubmit,
  reset,
  watch,
  setValue,
  formState: { errors },
} = useForm<
  CandidateProfileFormInput,
  unknown,
  CandidateProfileFormValues
>({
  resolver: zodResolver(candidateProfileSchema),
  defaultValues: profile
    ? {
        ...profile,
        education: profile.education.map((item) => ({
          ...item,
          endYear: item.endYear ?? undefined,
        })),
      }
    : defaultValues,
});

  useEffect(() => {
    if (profile) {
      reset({
        ...profile,
        education: profile.education.map((item) => ({
          ...item,
          endYear: item.endYear ?? undefined,
        })),
      });
    }
  }, [profile, reset]);

  const skills = watch("skills");
  const preferredRoles = watch("preferredJobRoles");

  const addPreferredRole = (role: string) => {
    const value = role.trim();

    if (
      value &&
      !preferredRoles.some(
        (item) => item.toLowerCase() === value.toLowerCase()
      ) &&
      preferredRoles.length < 20
    ) {
      setValue("preferredJobRoles", [...preferredRoles, value], {
        shouldValidate: true,
      });
    }
  };

  const removePreferredRole = (role: string) => {
    setValue(
      "preferredJobRoles",
      preferredRoles.filter((item) => item !== role),
      { shouldValidate: true }
    );
  };

  const onSubmit = (data: CandidateProfileFormValues) => {
    const payload = {
      ...data,
      portfolioUrl: data.portfolioUrl || undefined,
      linkedInUrl: data.linkedInUrl || undefined,
      githubUrl: data.githubUrl || undefined,
    };

    if (isEditing) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200";

  const mutationError = isEditing
    ? updateMutation.error
    : createMutation.error;

  const isSuccess = isEditing
    ? updateMutation.isSuccess
    : createMutation.isSuccess;

  return (
    <motion.form
      onSubmit={handleSubmit(onSubmit)}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-7 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7 dark:bg-slate-900"
    >
      {/* Professional summary */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-[#DDF7EE] p-2.5 dark:bg-emerald-950">
            <Briefcase className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-950 dark:text-white">
              Professional Information
            </h3>
            <p className="text-xs text-muted-foreground">
              Tell recruiters about your professional background.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelClass}>Professional Headline</label>
            <input
              {...register("headline")}
              className={inputClass}
              placeholder="Full Stack Developer | React | Node.js"
            />
            {errors.headline && (
              <p className="mt-1 text-xs text-red-500">
                {errors.headline.message}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Professional Summary</label>
            <textarea
              {...register("summary")}
              rows={5}
              className={`${inputClass} resize-none`}
              placeholder="Describe your experience, strengths and career goals..."
            />
            {errors.summary && (
              <p className="mt-1 text-xs text-red-500">
                {errors.summary.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Years of Experience</label>
              <input
                type="number"
                min="0"
                max="60"
                step="0.5"
                {...register("experienceYears")}
                className={inputClass}
              />
              {errors.experienceYears && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.experienceYears.message}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Current Location</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  {...register("currentLocation")}
                  className={`${inputClass} pl-11`}
                  placeholder="City, Country"
                />
              </div>
              {errors.currentLocation && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.currentLocation.message}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-border" />

      {/* Skills */}
      <SkillsInput
        skills={skills}
        onChange={(value) =>
          setValue("skills", value, { shouldValidate: true })
        }
        error={errors.skills?.message}
      />

      <div className="border-t border-border" />

      {/* Education */}
      <EducationFields
        control={control}
        register={register}
        errors={errors}
      />

      <div className="border-t border-border" />

      {/* Preferred roles */}
      <section>
        <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">
          Preferred Job Roles
        </h3>

        <input
          id="preferredRoleInput"
          className={inputClass}
          placeholder="Enter a role and press Enter"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();

              const input = event.currentTarget;
              addPreferredRole(input.value);
              input.value = "";
            }
          }}
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {preferredRoles.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-2 rounded-full bg-[#E8F7BE] px-3 py-2 text-xs font-medium text-slate-800 dark:bg-emerald-950 dark:text-emerald-300"
            >
              {role}

              <button
                type="button"
                onClick={() => removePreferredRole(role)}
                aria-label={`Remove ${role}`}
                className="hover:text-red-500"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {errors.preferredJobRoles && (
          <p className="mt-1 text-xs text-red-500">
            {errors.preferredJobRoles.message}
          </p>
        )}
      </section>

      <div className="border-t border-border" />

      {/* Professional links */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Globe className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Professional Links
          </h3>
        </div>

        {[
          { name: "portfolioUrl" as const, label: "Portfolio URL" },
          { name: "linkedInUrl" as const, label: "LinkedIn URL" },
          { name: "githubUrl" as const, label: "GitHub URL" },
        ].map((item) => (
          <div key={item.name} className="mb-4">
            <label className={labelClass}>{item.label}</label>
            <input
              {...register(item.name)}
              className={inputClass}
              placeholder="https://..."
            />
            {errors[item.name] && (
              <p className="mt-1 text-xs text-red-500">
                {errors[item.name]?.message}
              </p>
            )}
          </div>
        ))}
      </section>

      {isSuccess && (
        <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          Candidate profile saved successfully.
        </p>
      )}

      {mutationError && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-300">
          {mutationError.message || "Unable to save candidate profile."}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-7 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300"
        >
          <Save className="h-4 w-4" />
          {isPending
            ? "Saving..."
            : isEditing
              ? "Update Profile"
              : "Create Profile"}
        </button>
      </div>
    </motion.form>
  );
}
