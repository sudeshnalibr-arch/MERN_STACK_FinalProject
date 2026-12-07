
import Link from "next/link";
import InterviewForm from "@/features/interviews/components/InterviewForm";

export default function RecruiterCreateInterviewPage() {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <Link
          href="/recruiter/interviews"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to interviews
        </Link>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Schedule an Interview
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Select a candidate's application, assign an interviewer, and schedule
          the interview.
        </p>
      </div>

      <InterviewForm />
    </main>
  );
}
