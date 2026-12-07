
import { LoaderCircle } from "lucide-react";

type LoadingSpinnerProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
};

const spinnerSizes = {
  sm: "h-4 w-4",
  md: "h-7 w-7",
  lg: "h-10 w-10",
};

export default function LoadingSpinner({
  label = "Loading...",
  size = "md",
  fullScreen = false,
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen flex-col" : "py-6"
      }`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        className={`${spinnerSizes[size]} animate-spin text-emerald-600 dark:text-emerald-400`}
      />

      {label && (
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
      )}
    </div>
  );
}
