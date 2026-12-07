"use client";

import { useEffect, useState } from "react";
import useDebounce from "@/hooks/useDebounce";

export default function SearchInput() {
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    if (!debouncedSearch.trim()) return;

    console.log("Search API request:", debouncedSearch);

    // Later, call your jobs or candidates search API here.
  }, [debouncedSearch]);

  return (
    <input
      type="search"
      value={search}
      onChange={(event) => setSearch(event.target.value)}
      placeholder="Search jobs..."
      className="w-full rounded-xl border border-border bg-card px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-emerald-500"
    />
  );
}