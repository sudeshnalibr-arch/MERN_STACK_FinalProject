
"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import JobForm from "@/features/jobs/components/JobForm";
import type { Job } from "@/features/jobs/job.types";

export default function AdminCreateJobPage() {
  const router = useRouter();

  function handleSuccess(_job: Job) {
    router.push("/admin/jobs");
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8"
    >
      <div>
        <Link
          href="/admin/jobs"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to jobs
        </Link>

        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Create a Job
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Add a new job opportunity to the TalentAI platform.
        </p>
      </div>

      <JobForm onSuccess={handleSuccess} />
    </motion.main>
  );
}
