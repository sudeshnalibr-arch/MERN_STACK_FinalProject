
import InterviewList from "@/features/interviews/components/InterviewList";

export default function CandidateInterviewsPage() {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Interviews
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          View your scheduled interviews, check the details, and confirm your
          attendance.
        </p>
      </div>

      <InterviewList detailsBasePath="/candidate/interviews" />
    </main>
  );
}
