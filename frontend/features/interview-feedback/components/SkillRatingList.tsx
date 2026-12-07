import type { SkillRating } from "../interview-feedback.types";

interface SkillRatingListProps {
  ratings: SkillRating[];
}

export default function SkillRatingList({
  ratings,
}: SkillRatingListProps) {
  if (!ratings.length) {
    return <p className="text-sm text-muted-foreground">No skill ratings available.</p>;
  }

  return (
    <div className="space-y-4">
      {ratings.map((item, index) => (
        <div key={`${item.skill}-${index}`}>
          <div className="flex justify-between gap-3">
            <span className="font-medium">{item.skill}</span>
            <span className="text-sm">{item.rating}/5</span>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(item.rating / 5) * 100}%` }}
            />
          </div>

          {item.comment && (
            <p className="mt-1 text-sm text-muted-foreground">
              {item.comment}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}