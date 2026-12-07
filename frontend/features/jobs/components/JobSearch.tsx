
"use client";

import { Search, X } from "lucide-react";

interface JobSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function JobSearch({
  value,
  onChange,
}: JobSearchProps) {
  return (
    <div className="relative w-full">
      <Search
        size={19}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
      />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search job title, company or skills..."
        className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-11 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}
