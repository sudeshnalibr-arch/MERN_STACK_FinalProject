
"use client";

import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  MapPin,
  GraduationCap,
  Code2,
  ExternalLink,
} from "lucide-react";

import useCandidateProfile from "../hooks/useCandidateProfile";
import CandidateProfileForm from "./CandidateProfileForm";

export default function CandidateProfile() {
  const { data, isLoading, isError } = useCandidateProfile();

  if (isLoading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  // If the backend reports that no candidate profile exists,
  // display an empty form so the candidate can create one.
  if (isError) {
    return (
      <CandidateProfileForm />
    );
  }

  const profile = data?.profile;

  if (!profile) {
    return <CandidateProfileForm />;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl border border-white/70 bg-gradient-to-br from-[#E8F7BE] via-[#CEFBD4] to-[#BDF7E5] p-6 shadow-sm dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-emerald-950"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/80 p-3 dark:bg-slate-700">
            <BriefcaseBusiness className="h-6 w-6 text-emerald-700 dark:text-emerald-400" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-white">
              Professional Profile
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Your professional identity on TalentAI.
            </p>
          </div>
        </div>

        <h3 className="mt-6 text-2xl font-bold text-slate-950 dark:text-white">
          {profile.headline}
        </h3>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700 dark:text-slate-300">
          {profile.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-700 dark:text-slate-300">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {profile.currentLocation}
          </span>

          <span className="flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4" />
            {profile.experienceYears} years experience
          </span>
        </div>
      </motion.div>

      {/* Skills */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center gap-2">
          <Code2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Skills
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-[#DDF7EE] px-3 py-2 text-xs font-medium text-slate-800 dark:bg-emerald-950 dark:text-emerald-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </motion.section>

      {/* Education */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Education
          </h3>
        </div>

        <div className="space-y-4">
          {profile.education.map((item, index) => (
            <div key={`${item.institution}-${index}`} className="border-l-2 border-emerald-400 pl-4">
              <h4 className="font-semibold text-slate-900 dark:text-white">
                {item.degree}
              </h4>

              <p className="text-sm text-muted-foreground">
                {item.fieldOfStudy} · {item.institution}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {item.startYear} – {item.endYear ?? "Present"}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Preferred roles */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
        <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">
          Preferred Job Roles
        </h3>

        <div className="flex flex-wrap gap-2">
          {profile.preferredJobRoles.map((role) => (
            <span
              key={role}
              className="rounded-full bg-[#E8F7BE] px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-emerald-300"
            >
              {role}
            </span>
          ))}
        </div>
      </section>

      {/* Professional links */}
      <section className="flex flex-wrap gap-4">
        {[
          { label: "Portfolio", url: profile.portfolioUrl },
          { label: "LinkedIn", url: profile.linkedInUrl },
          { label: "GitHub", url: profile.githubUrl },
        ]
          .filter((item) => item.url)
          .map((item) => (
            <a
              key={item.label}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              {item.label}
              <ExternalLink className="h-4 w-4" />
            </a>
          ))}
      </section>

      {/* Edit form */}
      <CandidateProfileForm profile={profile} />
    </div>
  );
}
