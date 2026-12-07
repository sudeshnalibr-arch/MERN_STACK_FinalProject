
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Save, Plus, X, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import useUpdateProfile from "../hooks/useUpdateProfile";
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
} from "../users.schema";
import type { User } from "../users.types";

interface ProfileFormProps {
  user: User;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const [skills, setSkills] = useState<string[]>(user.skills ?? []);
  const [newSkill, setNewSkill] = useState("");

  const updateMutation = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? "",
      bio: user.bio ?? "",
      location: user.location ?? "",
      skills: user.skills ?? [],
    },
  });

  useEffect(() => {
    reset({
      name: user.name,
      phone: user.phone ?? "",
      bio: user.bio ?? "",
      location: user.location ?? "",
      skills: user.skills ?? [],
    });

    setSkills(user.skills ?? []);
  }, [user, reset]);

  const addSkill = () => {
    const value = newSkill.trim();

    if (!value || skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      return;
    }

    setSkills((current) => [...current, value]);
    setNewSkill("");
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills((current) =>
      current.filter((skill) => skill !== skillToRemove)
    );
  };

  const onSubmit = (data: UpdateProfileFormValues) => {
    updateMutation.mutate({
      ...data,
      skills,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200";

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6 dark:bg-slate-900"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-[#DDF7EE] p-2.5 dark:bg-emerald-950">
          <UserRound className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
        </div>

        <div>
          <h3 className="font-semibold text-slate-950 dark:text-white">
            Personal Information
          </h3>
          <p className="text-xs text-muted-foreground">
            Update your personal details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name
          </label>

          <input
            id="name"
            {...register("name")}
            className={inputClass}
            placeholder="Your full name"
          />

          {errors.name && (
            <p className="mt-1 text-xs text-red-500">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address
          </label>

          <input
            id="email"
            value={user.email}
            disabled
            className={`${inputClass} cursor-not-allowed opacity-60`}
          />

          <p className="mt-1 text-xs text-muted-foreground">
            Contact your administrator if you need to change your email.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone Number
            </label>

            <input
              id="phone"
              {...register("phone")}
              className={inputClass}
              placeholder="Enter phone number"
            />

            {errors.phone && (
              <p className="mt-1 text-xs text-red-500">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="location" className={labelClass}>
              Location
            </label>

            <input
              id="location"
              {...register("location")}
              className={inputClass}
              placeholder="City, Country"
            />

            {errors.location && (
              <p className="mt-1 text-xs text-red-500">
                {errors.location.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="bio" className={labelClass}>
            About Me
          </label>

          <textarea
            id="bio"
            {...register("bio")}
            rows={4}
            className={`${inputClass} resize-none`}
            placeholder="Write a short introduction about yourself..."
          />

          {errors.bio && (
            <p className="mt-1 text-xs text-red-500">
              {errors.bio.message}
            </p>
          )}
        </div>

        {/* Skills */}
        <div>
          <label className={labelClass}>Skills</label>

          <div className="flex gap-2">
            <input
              value={newSkill}
              onChange={(event) => setNewSkill(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSkill();
                }
              }}
              className={inputClass}
              placeholder="Add a skill"
            />

            <button
              type="button"
              onClick={addSkill}
              className="rounded-xl bg-slate-950 px-4 text-white transition hover:bg-slate-800 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300"
              aria-label="Add skill"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-2 rounded-full bg-[#DDF7EE] px-3 py-1.5 text-xs font-medium text-slate-800 dark:bg-emerald-950 dark:text-emerald-300"
              >
                {skill}

                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {updateMutation.isSuccess && (
          <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
            Profile updated successfully.
          </p>
        )}

        {updateMutation.isError && (
          <p role="alert" className="text-sm text-red-500">
            {updateMutation.error.message || "Unable to update profile."}
          </p>
        )}

        <div className="flex justify-end border-t border-border pt-5">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300"
          >
            <Save className="h-4 w-4" />
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </motion.section>
  );
}
