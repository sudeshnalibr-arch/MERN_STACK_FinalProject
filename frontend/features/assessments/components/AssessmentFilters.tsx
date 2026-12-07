
"use client";

import { motion } from "framer-motion";

import type {
  AssessmentFilters as Filters,
  AssessmentCategory,
  AssessmentDifficulty,
} from "../assessment.types";

interface AssessmentFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function AssessmentFilters({
  filters,
  onChange,
}: AssessmentFiltersProps) {
  function update<K extends keyof Filters>(
    key: K,
    value: Filters[K]
  ) {
    onChange({
      ...filters,
      [key]: value,
      page: 1,
    });
  }

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-3"
    >
      {/* Search */}
      <input
        type="search"
        value={filters.search ?? ""}
        onChange={(event) => update("search", event.target.value)}
        placeholder="Search assessments..."
        className={inputClass}
      />

      {/* Category filter */}
      <select
        value={filters.category ?? ""}
        onChange={(event) =>
          update(
            "category",
            (event.target.value || undefined) as
              | AssessmentCategory
              | undefined
          )
        }
        className={inputClass}
      >
        <option value="">All categories</option>
        <option value="technical">Technical</option>
        <option value="aptitude">Aptitude</option>
        <option value="coding">Coding</option>
        <option value="communication">Communication</option>
        <option value="general">General</option>
      </select>

      {/* Difficulty filter */}
      <select
        value={filters.difficulty ?? ""}
        onChange={(event) =>
          update(
            "difficulty",
            (event.target.value || undefined) as
              | AssessmentDifficulty
              | undefined
          )
        }
        className={inputClass}
      >
        <option value="">All difficulties</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>
    </motion.div>
  );
}
