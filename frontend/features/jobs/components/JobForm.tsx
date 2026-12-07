"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X, LoaderCircle } from "lucide-react";

import {
  jobSchema,
  type JobFormInput,
  type JobFormValues,
} from "../job.schema";

import type { Job, JobFormData } from "../job.types";
import useCreateJob from "../hooks/useCreateJob";
import useUpdateJob from "../hooks/useUpdateJob";

interface JobFormProps {
  initialJob?: Job;
  onSuccess?: (job: Job) => void;
}

const emptyValues: JobFormInput = {
  title: "",
  description: "",
  company: "",
  location: "",
  employmentType: "full-time",
  workplaceType: "onsite",
  experienceLevel: "entry",

  salary: {
    min: undefined,
    max: undefined,
    currency: "INR",
  },

  experience: {
    min: 0,
    max: undefined,
  },

  skills: [],
  requirements: [],
  responsibilities: [],
  openings: 1,
  applicationDeadline: "",
  status: "draft",
};

export default function JobForm({ initialJob, onSuccess }: JobFormProps) {
  const [skillInput, setSkillInput] = useState("");
  const [requirementInput, setRequirementInput] = useState("");
  const [responsibilityInput, setResponsibilityInput] = useState("");

  const createJob = useCreateJob();
  const updateJob = useUpdateJob();

  const isEditMode = Boolean(initialJob);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<JobFormInput, unknown, JobFormValues>({
    resolver: zodResolver(jobSchema) as Resolver<
      JobFormInput,
      unknown,
      JobFormValues
    >,
    defaultValues: emptyValues,
  });

  const skills = watch("skills");
  const requirements = watch("requirements");
  const responsibilities = watch("responsibilities");

  // Populate the form when editing an existing job.
  useEffect(() => {
    if (!initialJob) return;

    reset({
      title: initialJob.title,
      description: initialJob.description,
      company: initialJob.company,
      location: initialJob.location,
      employmentType: initialJob.employmentType,
      workplaceType: initialJob.workplaceType,
      experienceLevel: initialJob.experienceLevel ?? "entry",

      salary: {
        min: initialJob.salary?.min ?? undefined,
        max: initialJob.salary?.max ?? undefined,
        currency: initialJob.salary?.currency ?? "INR",
      },
      
      experience: {
        min: initialJob.experience?.min ?? 0,
        max: initialJob.experience?.max ?? undefined,
      },

      skills: initialJob.skills ?? [],
      requirements: initialJob.requirements ?? [],
      responsibilities: initialJob.responsibilities ?? [],
      openings: initialJob.openings,

      applicationDeadline: initialJob.applicationDeadline
        ? initialJob.applicationDeadline.slice(0, 10)
        : "",

      status: initialJob.status,
    });
  }, [initialJob, reset]);

  function addSkill() {
    const newSkill = skillInput.trim();

    if (!newSkill) return;

    const alreadyExists = skills.some(
      (skill) => skill.toLowerCase() === newSkill.toLowerCase(),
    );

    if (alreadyExists) {
      setSkillInput("");
      return;
    }

    setValue("skills", [...skills, newSkill], {
      shouldValidate: true,
      shouldDirty: true,
    });

    setSkillInput("");
  }

  function removeSkill(index: number) {
    setValue(
      "skills",
      skills.filter((_, currentIndex) => currentIndex !== index),
      {
        shouldValidate: true,
        shouldDirty: true,
      },
    );
  }

  function addRequirement() {
    const newRequirement = requirementInput.trim();

    if (!newRequirement) return;

    const alreadyExists = requirements.some(
      (item) => item.toLowerCase() === newRequirement.toLowerCase(),
    );

    if (alreadyExists) {
      setRequirementInput("");
      return;
    }

    setValue("requirements", [...requirements, newRequirement], {
      shouldValidate: true,
      shouldDirty: true,
    });

    setRequirementInput("");
  }

  function removeRequirement(index: number) {
    setValue(
      "requirements",
      requirements.filter((_, currentIndex) => currentIndex !== index),
      {
        shouldValidate: true,
        shouldDirty: true,
      },
    );
  }

  function addResponsibility() {
    const newResponsibility = responsibilityInput.trim();

    if (!newResponsibility) return;

    const alreadyExists = responsibilities.some(
      (item) => item.toLowerCase() === newResponsibility.toLowerCase(),
    );

    if (alreadyExists) {
      setResponsibilityInput("");
      return;
    }

    setValue("responsibilities", [...responsibilities, newResponsibility], {
      shouldValidate: true,
      shouldDirty: true,
    });

    setResponsibilityInput("");
  }

  function removeResponsibility(index: number) {
    setValue(
      "responsibilities",
      responsibilities.filter((_, currentIndex) => currentIndex !== index),
      {
        shouldValidate: true,
        shouldDirty: true,
      },
    );
  }
  const onSubmit = async (values: JobFormValues) => {
    const payload: JobFormData = {
      ...values,

      salary: {
        ...values.salary,
        min:
          values.salary.min === undefined
            ? undefined
            : Number(values.salary.min),
        max:
          values.salary.max === undefined
            ? undefined
            : Number(values.salary.max),
      },

      experience: {
        min: Number(values.experience.min),
        max:
          values.experience.max === undefined
            ? undefined
            : Number(values.experience.max),
      },

      openings: Number(values.openings),

      applicationDeadline: values.applicationDeadline || undefined,
    };

    try {
      let savedJob: Job;

      if (initialJob) {
        savedJob = await updateJob.mutateAsync({
          id: initialJob._id,
          payload,
        });
      } else {
        savedJob = await createJob.mutateAsync(payload);
      }

      onSuccess?.(savedJob);
    } catch {
      // Mutation errors are displayed below.
    }
  };

  const isPending = createJob.isPending || updateJob.isPending;
  const mutationError = createJob.error || updateJob.error;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold">
          {isEditMode ? "Edit job" : "Create a new job"}
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Provide the job details candidates need to know.
        </p>
      </div>

      {mutationError && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {mutationError instanceof Error
            ? mutationError.message
            : "Something went wrong. Please try again."}
        </p>
      )}

      {/* Basic information */}
      <section className="space-y-4">
        <h3 className="font-semibold">Basic information</h3>

        <div>
          <label className="mb-2 block text-sm font-medium">Job title</label>

          <input
            {...register("title")}
            placeholder="e.g. Senior Node.js Developer"
            className="form-input"
          />

          <p className="form-error">{errors.title?.message}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">Company</label>

            <input
              {...register("company")}
              placeholder="Company name"
              className="form-input"
            />

            <p className="form-error">{errors.company?.message}</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Location</label>

            <input
              {...register("location")}
              placeholder="e.g. Kolkata, India"
              className="form-input"
            />

            <p className="form-error">{errors.location?.message}</p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Job description
          </label>

          <textarea
            {...register("description")}
            rows={7}
            placeholder="Describe responsibilities, requirements and expectations..."
            className="form-input min-h-40 resize-y"
          />

          <p className="form-error">{errors.description?.message}</p>
        </div>
      </section>

      {/* Job type */}
      <section className="space-y-4">
        <h3 className="font-semibold">Job type</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Employment type
            </label>

            <select {...register("employmentType")} className="form-input">
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Workplace type
            </label>

            <select {...register("workplaceType")} className="form-input">
              <option value="onsite">On-site</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        </div>
      </section>

      {/* Salary */}
      <section className="space-y-4">
        <h3 className="font-semibold">Salary range</h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Minimum salary
            </label>

            <input
              type="number"
              min="0"
              {...register("salary.min", {
                setValueAs: (value) =>
                  value === "" ? undefined : Number(value),
              })}
              placeholder="300000"
              className="form-input"
            />

            <p className="form-error">{errors.salary?.min?.message}</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Maximum salary
            </label>

            <input
              type="number"
              min="0"
              {...register("salary.max", {
                setValueAs: (value) =>
                  value === "" ? undefined : Number(value),
              })}
              placeholder="500000"
              className="form-input"
            />

            <p className="form-error">{errors.salary?.max?.message}</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Currency</label>

            <select {...register("salary.currency")} className="form-input">
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section className="space-y-4">
        <h3 className="font-semibold">Experience required</h3>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Experience level
          </label>

          <select {...register("experienceLevel")} className="form-input">
            <option value="entry">Entry Level</option>
            <option value="junior">Junior Level</option>
            <option value="mid">Mid Level</option>
            <option value="senior">Senior Level</option>
            <option value="lead">Lead Level</option>
          </select>

          <p className="form-error">{errors.experienceLevel?.message}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Minimum years
            </label>

            <input
              type="number"
              min="0"
              {...register("experience.min", {
                setValueAs: (value) =>
                  value === "" ? undefined : Number(value),
              })}
              className="form-input"
            />

            <p className="form-error">{errors.experience?.min?.message}</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Maximum years
            </label>

            <input
              type="number"
              min="0"
              {...register("experience.max", {
                setValueAs: (value) =>
                  value === "" ? undefined : Number(value),
              })}
              placeholder="Optional"
              className="form-input"
            />

            <p className="form-error">{errors.experience?.max?.message}</p>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section className="space-y-3">
        <h3 className="font-semibold">Required skills</h3>

        <div className="flex gap-2">
          <input
            value={skillInput}
            onChange={(event) => setSkillInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addSkill();
              }
            }}
            placeholder="Enter a skill, e.g. Node.js"
            className="form-input"
          />

          <button
            type="button"
            onClick={addSkill}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
          >
            <Plus size={17} />
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className="flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-2 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
            >
              {skill}

              <button
                type="button"
                onClick={() => removeSkill(index)}
                aria-label={`Remove ${skill}`}
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>

        <p className="form-error">{errors.skills?.message}</p>
      </section>

      {/* Requirements */}
      <section className="space-y-3">
        <h3 className="font-semibold">Job requirements</h3>

        <p className="text-sm text-muted-foreground">
          Mention the qualifications and knowledge candidates should have.
        </p>

        <div className="flex gap-2">
          <input
            value={requirementInput}
            onChange={(event) => setRequirementInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addRequirement();
              }
            }}
            placeholder="e.g. Good knowledge of JavaScript"
            className="form-input"
          />

          <button
            type="button"
            onClick={addRequirement}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
          >
            <Plus size={17} />
            Add
          </button>
        </div>

        <ul className="space-y-2">
          {requirements.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"
            >
              <span>{item}</span>

              <button
                type="button"
                onClick={() => removeRequirement(index)}
                aria-label={`Remove requirement ${item}`}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>

        <p className="form-error">{errors.requirements?.message}</p>
      </section>

      {/* Responsibilities */}
      <section className="space-y-3">
        <h3 className="font-semibold">Job responsibilities</h3>

        <p className="text-sm text-muted-foreground">
          Describe the tasks the selected candidate will perform.
        </p>

        <div className="flex gap-2">
          <input
            value={responsibilityInput}
            onChange={(event) => setResponsibilityInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addResponsibility();
              }
            }}
            placeholder="e.g. Develop and maintain REST APIs"
            className="form-input"
          />

          <button
            type="button"
            onClick={addResponsibility}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
          >
            <Plus size={17} />
            Add
          </button>
        </div>

        <ul className="space-y-2">
          {responsibilities.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"
            >
              <span>{item}</span>

              <button
                type="button"
                onClick={() => removeResponsibility(index)}
                aria-label={`Remove responsibility ${item}`}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>

        <p className="form-error">{errors.responsibilities?.message}</p>
      </section>

      {/* Other details */}
      <section className="space-y-4">
        <h3 className="font-semibold">Other details</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Number of openings
            </label>

            <input
              type="number"
              min="1"
              {...register("openings")}
              className="form-input"
            />

            <p className="form-error">{errors.openings?.message}</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Application deadline
            </label>

            <input
              type="date"
              {...register("applicationDeadline")}
              className="form-input"
            />

            <p className="form-error">{errors.applicationDeadline?.message}</p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Job status</label>

          <select {...register("status")} className="form-input">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </section>

      {/* Submit */}
      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
        <button
          type="submit"
          disabled={isPending}
          className="flex min-w-40 items-center justify-center gap-2 rounded-xl bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {isPending && <LoaderCircle size={17} className="animate-spin" />}

          {isPending ? "Saving..." : isEditMode ? "Update job" : "Create job"}
        </button>
      </div>
    </form>
  );
}
