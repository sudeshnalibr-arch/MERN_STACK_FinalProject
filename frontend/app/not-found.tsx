
import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950">
        <SearchX className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
      </div>

      <h1 className="text-7xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-semibold text-foreground">
        Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-muted-foreground">
        Sorry, the page you are looking for does not exist or may have been moved.
      </p>

      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </main>
  );
}
