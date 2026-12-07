import type { InterviewFeedback } from "../interview-feedback.types";

interface FeedbackCardProps {
  feedback: InterviewFeedback;
}

export default function FeedbackCard({
  feedback,
}: FeedbackCardProps) {
  return (
    <article className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">Interview feedback</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {new Date(feedback.createdAt).toLocaleDateString()}
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm">
          {feedback.overallRating}/5
        </span>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        {feedback.comments}
      </p>
    </article>
  );
}
