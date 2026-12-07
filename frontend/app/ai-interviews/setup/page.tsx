
import AIInterviewSetup from "@/features/ai-interviews/components/AIInterviewSetup";

export default function AIInterviewSetupPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">
          Set Up Your AI Interview
        </h1>

        <p className="mt-2 text-muted-foreground">
          Customize your mock interview according to your
          experience and career goals.
        </p>
      </div>

      <AIInterviewSetup />
    </main>
  );
}
