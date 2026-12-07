import InterviewForm from "@/features/interviews/components/InterviewForm";

export default function CreateInterviewPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Schedule an interview</h1>
      <InterviewForm />
    </main>
  );
}