import InterviewDetails from "@/features/interviews/components/InterviewDetails";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function InterviewDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

  return (
    <main className="p-6">
      <InterviewDetails id={id} />
    </main>
  );
}