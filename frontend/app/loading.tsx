
import { LoaderCircle, BrainCircuit } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background">
      {/* Logo */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950">
        <BrainCircuit className="h-9 w-9 text-emerald-600 dark:text-emerald-400" />
      </div>

      {/* Application name */}
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        TalentAI
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        Preparing your interview workspace...
      </p>

      {/* Loading spinner */}
      <div className="mt-6 flex items-center gap-2">
        <LoaderCircle className="h-5 w-5 animate-spin text-emerald-600 dark:text-emerald-400" />

        <span className="text-sm text-muted-foreground">
          Please wait
        </span>
      </div>
    </main>
  );
}
