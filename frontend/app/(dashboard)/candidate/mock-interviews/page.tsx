
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, ClipboardList } from "lucide-react";

import { useMockInterviews } from "@/features/mock-interview/hooks/useMockInterview";

export default function MockInterviewsPage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useMockInterviews({
    page: 1,
    limit: 10,
  });

  const sessions = data?.sessions ?? [];

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Mock Interviews
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Practice interview questions and improve your interview skills.
          </p>
        </div>

        <Link
          href="/candidate/mock-interviews/create"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Start New Mock Interview
        </Link>
      </motion.div>

      {isLoading && (
        <div className="py-12 text-center text-muted-foreground">
          Loading your mock interviews...
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <p>Unable to load mock interviews.</p>
          <button
            onClick={() => refetch()}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && sessions.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-10 text-center"
        >
          <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No mock interviews yet
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Create your first mock interview to start practicing.
          </p>

          <Link
            href="/candidate/mock-interviews/create"
            className="mt-5 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Create Mock Interview
          </Link>
        </motion.div>
      )}

      {!isLoading && !isError && sessions.length > 0 && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.08 },
            },
          }}
          className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
        >
          {sessions.map((session) => (
            <motion.div
              key={session._id}
              variants={{
                hidden: { opacity: 0, y: 15 },
                visible: { opacity: 1, y: 0 },
              }}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold text-foreground">
                  {session.role}
                </h2>

                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium capitalize text-muted-foreground">
                  {session.status}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <p>
                  Experience:{" "}
                  <span className="capitalize text-foreground">
                    {session.experienceLevel}
                  </span>
                </p>

                <p>
                  Difficulty:{" "}
                  <span className="capitalize text-foreground">
                    {session.difficulty}
                  </span>
                </p>

                <p>
                  Question type:{" "}
                  <span className="capitalize text-foreground">
                    {session.questionType}
                  </span>
                </p>

                <p>
                  Questions:{" "}
                  <span className="text-foreground">
                    {session.totalQuestions}
                  </span>
                </p>

                <p>
                  Created:{" "}
                  <span className="text-foreground">
                    {new Date(session.createdAt).toLocaleDateString()}
                  </span>
                </p>
              </div>

              <Link
                href={`/candidate/mock-interviews/${session._id}`}
                className="mt-5 block rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                View Interview
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </main>
  );
}
