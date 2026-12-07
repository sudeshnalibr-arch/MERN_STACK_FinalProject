
"use client";

import { motion } from "framer-motion";
import { MapPin, BriefcaseBusiness, ArrowUpRight } from "lucide-react";

import type { CandidateListItem } from "../candidate.types";

interface CandidateCardProps {
  candidate: CandidateListItem;
}

export default function CandidateCard({
  candidate,
}: CandidateCardProps) {
  const { user, profile } = candidate;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#DDF7EE] text-lg font-bold text-slate-800 dark:bg-emerald-950 dark:text-emerald-300">
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </div>

        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-950 dark:text-white">
            {user.name}
          </h3>

          <p className="truncate text-xs text-muted-foreground">
            {user.email}
          </p>
        </div>
      </div>

      <h4 className="mt-5 font-semibold text-slate-900 dark:text-white">
        {profile.headline}
      </h4>

      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
        {profile.summary}
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {profile.currentLocation}
        </span>

        <span className="flex items-center gap-1">
          <BriefcaseBusiness className="h-3.5 w-3.5" />
          {profile.experienceYears} years
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {profile.skills.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-[#DDF7EE] px-3 py-1.5 text-xs text-slate-800 dark:bg-emerald-950 dark:text-emerald-300"
          >
            {skill}
          </span>
        ))}

        {profile.skills.length > 4 && (
          <span className="rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
            +{profile.skills.length - 4} more
          </span>
        )}
      </div>

      <a
        href={`/candidates/${user._id}`}
        className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-600 dark:text-emerald-400"
      >
        View Candidate
        <ArrowUpRight className="h-4 w-4" />
      </a>
    </motion.article>
  );
}
