
import AIFeedbackReport from "@/features/ai-interviews/components/AIFeedbackReport";

interface AIFeedbackPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AIFeedbackPage({
  params,
}: AIFeedbackPageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">
          AI Interview Feedback
        </h1>

        <p className="mt-2 text-muted-foreground">
          Review your performance and identify areas for improvement.
        </p>
      </div>

      <AIFeedbackReport id={id} />
    </main>
  );
}
