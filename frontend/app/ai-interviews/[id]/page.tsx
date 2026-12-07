
import AIInterviewRoom from "@/features/ai-interviews/components/AIInterviewRoom";

interface AIInterviewPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AIInterviewPage({
  params,
}: AIInterviewPageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">
          AI Mock Interview
        </h1>

        <p className="mt-2 text-muted-foreground">
          Answer the questions and demonstrate your skills.
        </p>
      </div>

      <AIInterviewRoom id={id} />
    </main>
  );
}
