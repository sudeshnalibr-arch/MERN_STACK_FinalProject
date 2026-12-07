import FeedbackList from "@/features/interview-feedback/components/FeedbackList";
import FeedbackForm from "@/features/interview-feedback/components/FeedbackForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function InterviewFeedbackPage({
  params,
}: PageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-bold">Interview Feedback</h1>
        <p className="mt-2 text-muted-foreground">
          Review or submit feedback for this interview.
        </p>
      </div>

      <FeedbackForm interviewId={id} />

      <section>
        <h2 className="mb-4 text-xl font-semibold">
          Submitted feedback
        </h2>
        <FeedbackList interviewId={id} />
      </section>
    </main>
  );
}