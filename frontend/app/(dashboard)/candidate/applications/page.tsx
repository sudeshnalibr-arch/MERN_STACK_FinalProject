
import MyApplications from "@/features/applications/components/MyApplications";

export default function CandidateApplicationsPage() {
  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          My Applications
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Track the jobs you have applied for and check their current status.
        </p>
      </div>

      <MyApplications />
    </main>
  );
}
