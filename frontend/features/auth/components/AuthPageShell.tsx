
"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Sparkles } from "lucide-react";

interface AuthPageShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export default function AuthPageShell({
  title,
  description,
  children,
}: AuthPageShellProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8F9E9] via-[#DDF7EE] to-[#BDF7E5] px-4 py-12 text-foreground transition-colors duration-300 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      {/* Decorative background circles */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#CEFBD4]/60 blur-3xl dark:bg-emerald-500/10" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#BDF7E5]/70 blur-3xl dark:bg-teal-500/10" />

      <motion.div
        initial={{ opacity: 0, y: 25, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Brand */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          className="mb-7 text-center"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-emerald-400 dark:text-slate-950">
              <Sparkles className="h-5 w-5" />
            </span>
            TalentAI
          </Link>

          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Your journey to interview success starts here.
          </p>
        </motion.div>

        {/* Authentication card */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.5 }}
          className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl sm:p-8 dark:border-slate-700/70 dark:bg-slate-900/85 dark:shadow-black/20"
        >
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
              {description}
            </p>
          </div>

          {children}
        </motion.section>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-6 text-center text-xs text-slate-600 dark:text-slate-500"
        >
          © {new Date().getFullYear()} TalentAI. All rights reserved.
        </motion.p>
      </motion.div>
    </main>
  );
}
