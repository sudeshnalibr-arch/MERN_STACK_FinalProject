
"use client";

import {
  useFieldArray,
  type Control,
  type UseFormRegister,
  type FieldErrors,
} from "react-hook-form";

import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Plus, Trash2 } from "lucide-react";

import type {
  CandidateProfileFormInput,
  CandidateProfileFormValues,
} from "../candidate.schema";

interface EducationFieldsProps {
  control: Control<
    CandidateProfileFormInput,
    unknown,
    CandidateProfileFormValues
  >;
  register: UseFormRegister<CandidateProfileFormInput>;
  errors: FieldErrors<CandidateProfileFormInput>;
}

export default function EducationFields({
  control,
  register,
  errors,
}: EducationFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "education",
  });

  const inputClass =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  const labelClass =
    "mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Education
          </h3>
        </div>

        <button
          type="button"
          onClick={() =>
            append({
              degree: "",
              institution: "",
              fieldOfStudy: "",
              startYear: new Date().getFullYear(),
              endYear: undefined,
            })
          }
          disabled={fields.length >= 20}
          className="inline-flex items-center gap-1 rounded-full bg-[#DDF7EE] px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#CEFBD4] disabled:opacity-50 dark:bg-emerald-950 dark:text-emerald-300"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Education
        </button>
      </div>

      <AnimatePresence initial={false}>
        {fields.map((field, index) => (
          <motion.div
            key={field.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 rounded-2xl border border-border bg-background p-4"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Education {index + 1}
              </p>

              <button
                type="button"
                onClick={() => remove(index)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                aria-label={`Remove education ${index + 1}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Degree</label>
                <input
                  {...register(`education.${index}.degree`)}
                  className={inputClass}
                  placeholder="B.Tech, MBA, MCA..."
                />
                {errors.education?.[index]?.degree && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.education[index]?.degree?.message}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Institution</label>
                <input
                  {...register(`education.${index}.institution`)}
                  className={inputClass}
                  placeholder="University or college"
                />
                {errors.education?.[index]?.institution && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.education[index]?.institution?.message}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Field of Study</label>
                <input
                  {...register(`education.${index}.fieldOfStudy`)}
                  className={inputClass}
                  placeholder="Computer Science"
                />
                {errors.education?.[index]?.fieldOfStudy && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.education[index]?.fieldOfStudy?.message}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Start Year</label>
                <input
                  type="number"
                  {...register(`education.${index}.startYear`)}
                  className={inputClass}
                />
                {errors.education?.[index]?.startYear && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.education[index]?.startYear?.message}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>End Year (Optional)</label>
                <input
                  type="number"
                  {...register(`education.${index}.endYear`)}
                  className={inputClass}
                  placeholder="Leave blank if ongoing"
                />
                {errors.education?.[index]?.endYear && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.education[index]?.endYear?.message}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {fields.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          No education details added yet.
        </p>
      )}
    </section>
  );
}
