
"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

import { jobApi } from "../job.api";
import { jobKeys } from "../job.keys";
import JobCard from "./JobCard";

export default function FeaturedJobs() {
  const { data, isLoading, isError } = useQuery({
    queryKey: jobKeys.featured(),
    queryFn: jobApi.getFeaturedJobs,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Opportunities
          </p>

          <h2 className="mt-2 text-2xl font-bold tracking-tight">
            Featured jobs
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Explore opportunities selected for talented candidates.
          </p>
        </div>

        <Link
          href="/jobs"
          className="flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Explore all jobs
          <ArrowRight size={16} />
        </Link>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">
          Loading featured jobs...
        </p>
      )}

      {isError && (
        <p className="text-sm text-muted-foreground">
          Featured jobs are temporarily unavailable.
        </p>
      )}

      {!isLoading && !isError && (
        <>
          {data?.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {data.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No featured jobs are available right now.
            </p>
          )}
        </>
      )}
    </section>
  );
}
