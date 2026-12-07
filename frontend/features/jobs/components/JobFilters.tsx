
"use client";

import type {
  EmploymentType,
  JobFilters as JobFiltersType,
  WorkplaceType,
} from "../job.types";

interface JobFiltersProps {
  filters: JobFiltersType;
  onChange: (filters: JobFiltersType) => void;
}

export default function JobFilters({
  filters,
  onChange,
}: JobFiltersProps) {
  function updateFilter(
    key: keyof JobFiltersType,
    value: string
  ) {
    onChange({
      ...filters,
      [key]: value || undefined,
      page: 1,
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <input
        value={filters.location ?? ""}
        onChange={(e) =>
          updateFilter("location", e.target.value)
        }
        placeholder="Filter by location"
        className="h-11 rounded-xl border border-border bg-card px-4 text-sm outline-none focus:border-emerald-500"
      />

      <select
        value={filters.employmentType ?? ""}
        onChange={(e) =>
          updateFilter(
            "employmentType",
            e.target.value as EmploymentType
          )
        }
        className="h-11 rounded-xl border border-border bg-card px-4 text-sm outline-none focus:border-emerald-500"
      >
        <option value="">All employment types</option>
        <option value="full-time">Full-time</option>
        <option value="part-time">Part-time</option>
        <option value="contract">Contract</option>
        <option value="internship">Internship</option>
      </select>

      <select
        value={filters.workplaceType ?? ""}
        onChange={(e) =>
          updateFilter(
            "workplaceType",
            e.target.value as WorkplaceType
          )
        }
        className="h-11 rounded-xl border border-border bg-card px-4 text-sm outline-none focus:border-emerald-500"
      >
        <option value="">All workplace types</option>
        <option value="onsite">On-site</option>
        <option value="remote">Remote</option>
        <option value="hybrid">Hybrid</option>
      </select>
    </div>
  );
}
