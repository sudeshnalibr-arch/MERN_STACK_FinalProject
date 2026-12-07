
"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({
  error,
  reset,
}: ErrorProps) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
        <AlertTriangle className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
      </div>

      <h1 className="text-3xl font-bold text-foreground">
        Something went wrong!
      </h1>

      <p className="mt-3 max-w-md text-muted-foreground">
        We encountered an unexpected error.
        Please try again.
      </p>

      {error.digest && (
        <p className="mt-2 text-xs text-muted-foreground">
          Error reference: {error.digest}
        </p>
      )}

      <Button
        onClick={() => reset()}
        className="mt-6 gap-2"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </Button>
    </main>
  );
}

