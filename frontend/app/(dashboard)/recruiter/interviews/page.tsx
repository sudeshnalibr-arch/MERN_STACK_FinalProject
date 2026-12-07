
import Link from "next/link";
import InterviewList from "@/features/interviews/components/InterviewList";

export default function RecruiterInterviewsPage() {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Interviews
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage interviews you have scheduled with candidates.
          </p>
        </div>

        <Link
          href="/recruiter/interviews/create"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          Schedule Interview
        </Link>
      </div>

      <InterviewList detailsBasePath="/recruiter/interviews" />
    </main>
  );
}
