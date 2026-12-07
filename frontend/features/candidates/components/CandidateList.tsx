
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Users, ChevronLeft, ChevronRight } from "lucide-react";

import useCandidates from "../hooks/useCandidates";
import CandidateCard from "./CandidateCard";

export default function CandidateList() {
  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("");
  const [location, setLocation] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useCandidates({
    search,
    skill,
    location,
    page,
    limit: 9,
  });

  return (
    <section className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
            Explore Candidates
          </h2>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Discover professionals and explore their experience and skills.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-3 dark:bg-slate-900">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search candidates..."
            className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <input
          value={skill}
          onChange={(event) => {
            setSkill(event.target.value);
            setPage(1);
          }}
          placeholder="Filter by skill..."
          className="rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-emerald-500"
        />

        <input
          value={location}
          onChange={(event) => {
            setLocation(event.target.value);
            setPage(1);
          }}
          placeholder="Filter by location..."
          className="rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-emerald-500"
        />
      </div>

      {isLoading && (
        <div className="flex min-h-48 items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      )}

      {isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-300">
          Unable to load candidates. Please try again.
        </p>
      )}

      {!isLoading && !isError && (
        <>
          <motion.div
            layout
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            {data?.candidates.map((candidate) => (
              <CandidateCard
                key={candidate.userId}
                candidate={candidate}
              />
            ))}
          </motion.div>

          {data?.candidates.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              No candidates found. Try changing your search filters.
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              Page {data?.page ?? page} of {data?.totalPages ?? 1}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-border p-2 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= (data?.totalPages ?? 1)}
                className="rounded-lg border border-border p-2 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
