
import InterviewList from "@/features/interviews/components/InterviewList";

export default function InterviewerInterviewsPage() {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Assigned Interviews
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          View and manage interviews assigned to you.
        </p>
      </div>

      <InterviewList detailsBasePath="/interviewer/interviews" />
    </main>
  );
}
