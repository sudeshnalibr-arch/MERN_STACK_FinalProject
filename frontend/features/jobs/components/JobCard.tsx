
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  MapPin,
  Clock3,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";

import type { Job } from "../job.types";

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  const salary = job.salary?.min || job.salary?.max
    ? `${job.salary.currency} ${
        job.salary.min?.toLocaleString("en-IN") ?? "Not specified"
      } - ${
        job.salary.max?.toLocaleString("en-IN") ?? "Not specified"
      }`
    : "Salary not disclosed";

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="dashboard-card flex h-full flex-col rounded-2xl border border-border bg-card p-5"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          <BriefcaseBusiness size={23} />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {job.workplaceType}
          </span>

          {job.isFeatured && (
            <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300">
              Featured
            </span>
          )}
        </div>
      </div>

      <h3 className="text-lg font-semibold text-foreground">
        {job.title}
      </h3>

      <p className="mt-1 text-sm text-muted-foreground">
        {job.company}
      </p>

      <div className="mt-4 space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <MapPin size={16} />
          {job.location}
        </p>

        <p className="flex items-center gap-2">
          <BriefcaseBusiness size={16} />
          {job.employmentType}
        </p>

        <p className="flex items-center gap-2">
          <Clock3 size={16} />
          {job.experience.min}
          {job.experience.max !== undefined
            ? ` - ${job.experience.max}`
            : "+"}{" "}
          years experience
        </p>

        <p className="flex items-center gap-2">
          <IndianRupee size={16} />
          {salary}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="rounded-lg bg-muted px-2.5 py-1 text-xs text-muted-foreground"
          >
            {skill}
          </span>
        ))}

        {job.skills.length > 4 && (
          <span className="rounded-lg bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            +{job.skills.length - 4} more
          </span>
        )}
      </div>

      <div className="mt-auto pt-5 mb-5">
        <Link
          href={`/jobs/${job._id}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          View details
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <Link
  href={`/jobs/${job._id}/apply`}
  className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
>
  Apply Now
</Link>
    </motion.article>
  );
}
