
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import MockInterviewForm from "@/features/mock-interview/components/MockInterviewForm";

export default function CreateMockInterviewPage() {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link
          href="/candidate/mock-interviews"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Mock Interviews
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
          Create Mock Interview
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Configure your interview based on your target role and experience.
        </p>
      </motion.div>

      <MockInterviewForm />
    </main>
  );
}
