import Link from "next/link";
import InterviewList from "@/features/interviews/components/InterviewList";

export default function InterviewsPage() {
  return (
    <main className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Interviews</h1>
          <p className="text-muted-foreground">
            Schedule and manage candidate interviews.
          </p>
        </div>

        <Link href="/interviews/create" className="btn-primary">
          Schedule interview
        </Link>
      </div>

      <InterviewList />
    </main>
  );
}