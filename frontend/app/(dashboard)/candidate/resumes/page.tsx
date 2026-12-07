"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Sparkles, Plus } from "lucide-react";

import ResumeUpload from "@/features/resumes/components/ResumeUpload";
import ResumeList from "@/features/resumes/components/ResumeList";

export default function CandidateResumesPage() {
  return (
    <div className="space-y-7 p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-[#DDF7EE] p-2.5 dark:bg-emerald-950">
            <FileText className="h-6 w-6 text-emerald-700 dark:text-emerald-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              My Resumes
            </h1>
            <p className="text-sm text-muted-foreground">
              Upload, manage and analyze your resumes.
            </p>
          </div>
        </div>

        <Link
          href="/candidate/resumes/builder"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Create with Resume Builder
        </Link>
      </motion.div>

      <div className="rounded-3xl bg-gradient-to-r from-[#E8F7BE] via-[#CEFBD4] to-[#BDF7E5] p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 h-6 w-6 shrink-0 text-slate-800" />

          <div>
            <h2 className="font-semibold text-slate-950">
              Make your resume AI-ready
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Upload your resume and let TalentAI extract your skills and
              professional information to help with your job search.
            </p>
          </div>
        </div>
      </div>

      <ResumeUpload />

      <ResumeList />
    </div>
  );
}