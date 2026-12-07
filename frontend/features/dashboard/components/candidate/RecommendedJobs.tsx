
"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BriefcaseBusiness,
  MapPin,
  Sparkles,
  Clock3,
} from "lucide-react";

export interface RecommendedJob {
  _id: string;
  title: string;
  company: string;
  location?: string;
  employmentType?: string;
  experienceLevel?: string;
  skills?: string[];
  salary?: {
    min?: number;
    max?: number;
    currency?: string;
  };
}

interface RecommendedJobsProps {
  jobs?: RecommendedJob[];
}

function formatSalary(salary?: RecommendedJob["salary"]) {
  if (!salary?.min && !salary?.max) return "Salary not specified";

  const currency = salary.currency || "INR";

  const formatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  });

  if (salary.min && salary.max) {
    return `${currency} ${formatter.format(
      salary.min
    )} - ${formatter.format(salary.max)}`;
  }

  return `${currency} ${formatter.format(
    salary.min || salary.max || 0
  )}`;
}

export default function RecommendedJobs({
  jobs = [],
}: RecommendedJobsProps) {
  return (
    <section className="dashboard-card rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-card-foreground">
              Recommended jobs
            </h2>

            <Sparkles size={17} className="text-primary" />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Opportunities that may match your skills
          </p>
        </div>

        <a
          href="/jobs"
          className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:inline-flex"
        >
          View all jobs
          <ArrowRight size={15} />
        </a>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
          <Sparkles
            size={30}
            className="mx-auto mb-3 text-primary"
          />

          <p className="font-medium text-card-foreground">
            Recommendations are coming soon
          </p>

          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Once job matching is enabled, suitable opportunities
            based on your profile and skills will appear here.
          </p>

          <a
            href="/candidate/jobs"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Explore all jobs
            <ArrowRight size={16} />
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {jobs.map((job, index) => (
            <motion.article
              key={job._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: index * 0.06,
              }}
              className="flex flex-col rounded-xl border border-border bg-background p-4 transition-all hover:border-primary/40 hover:shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-secondary p-3 text-primary">
                  <BriefcaseBusiness size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-card-foreground">
                    {job.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {job.company}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {job.location && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1.5 text-xs text-muted-foreground">
                    <MapPin size={13} />
                    {job.location}
                  </span>
                )}

                {job.employmentType && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1.5 text-xs capitalize text-muted-foreground">
                    <Clock3 size={13} />
                    {job.employmentType.replace("-", " ")}
                  </span>
                )}
              </div>

              {job.experienceLevel && (
                <p className="mt-3 text-xs capitalize text-muted-foreground">
                  Experience: {job.experienceLevel}
                </p>
              )}

              {job.skills && job.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
                <span className="text-xs font-medium text-muted-foreground">
                  {formatSalary(job.salary)}
                </span>

                <a
                  href={`/jobs/${job._id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                >
                  View details
                  <ArrowRight size={15} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
