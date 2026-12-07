"use client";

interface FeedbackRatingProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export default function FeedbackRating({
  label,
  value,
  onChange,
  disabled = false,
}: FeedbackRatingProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>

      <div className="flex items-center gap-2">
        {Array.from({ length: 5 }, (_, index) => {
          const rating = index + 1;

          return (
            <button
              key={rating}
              type="button"
              disabled={disabled}
              onClick={() => onChange(rating)}
              aria-label={`Rate ${rating} out of 5`}
              className={`text-2xl disabled:cursor-not-allowed ${
                rating <= value
                  ? "text-yellow-500"
                  : "text-muted-foreground/30"
              }`}
            >
              ★
            </button>
          );
        })}

        <span className="text-sm text-muted-foreground">
          {value}/5
        </span>
      </div>
    </div>
  );
}