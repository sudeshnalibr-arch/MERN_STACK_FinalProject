import Link from "next/link";

export default function AIInterviewsPage() {
  return (
    <main className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">
          AI Mock Interviews
        </h1>

        <p className="mt-2 text-muted-foreground">
          Practice interviews and receive AI-powered feedback.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">
          Prepare for your next interview
        </h2>

        <p className="mt-2 text-muted-foreground">
          Choose your job role, skills, difficulty, and interview duration.
        </p>

        <Link
          href="/ai-interviews/setup"
          className="btn-primary mt-5 inline-block"
        >
          Start a mock interview
        </Link>
      </div>
    </main>
  );
}