import type { InterviewFeedback } from "../interview-feedback.types";
import SkillRatingList from "./SkillRatingList";

interface PerformanceSummaryProps {
  feedback: InterviewFeedback;
}

export default function PerformanceSummary({
  feedback,
}: PerformanceSummaryProps) {
  const ratings = [
    { label: "Overall performance", value: feedback.overallRating },
    { label: "Technical knowledge", value: feedback.technicalRating },
    { label: "Communication", value: feedback.communicationRating },
    { label: "Problem solving", value: feedback.problemSolvingRating },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Overall performance
        </p>

        <p className="mt-2 text-4xl font-bold">
          {feedback.overallRating}/5
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {ratings.map((rating) => (
            <div key={rating.label}>
              <div className="flex justify-between text-sm">
                <span>{rating.label}</span>
                <span>{rating.value}/5</span>
              </div>

              <div className="mt-2 h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${(rating.value / 5) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <h2 className="font-semibold">Skill ratings</h2>
        <div className="mt-4">
          <SkillRatingList ratings={feedback.skillRatings} />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Strengths</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {feedback.strengths.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Areas to improve</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {feedback.weaknesses.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <h2 className="font-semibold">Interviewer comments</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          {feedback.comments}
        </p>

        <h3 className="mt-5 font-semibold">Recommendations</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {feedback.recommendations}
        </p>
      </section>
    </div>
  );
}