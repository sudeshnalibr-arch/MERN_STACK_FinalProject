
import type { InterviewRound } from "../interview.types";

interface InterviewRoundListProps {
  rounds: InterviewRound[];
}

export default function InterviewRoundList({
  rounds,
}: InterviewRoundListProps) {
  if (!rounds.length) {
    return <p>No interview rounds added yet.</p>;
  }

  return (
    <div className="space-y-3">
      {rounds.map((round, index) => (
        <div
          key={round._id ?? `${round.roundNumber}-${index}`}
          className="rounded-lg border p-4"
        >
          <div className="flex justify-between gap-3">
            <h3 className="font-semibold">
              Round {round.roundNumber}: {round.title}
            </h3>

            <span className="text-sm capitalize text-muted-foreground">
              {round.status.replace("_", " ")}
            </span>
          </div>

          {round.description && (
            <p className="mt-2 text-sm text-muted-foreground">
              {round.description}
            </p>
          )}

          <p className="mt-2 text-sm">
            Duration: {round.duration} minutes
          </p>

          {round.scheduledAt && (
            <p className="text-sm">
              Scheduled: {new Date(round.scheduledAt).toLocaleString()}
            </p>
          )}

          {round.score !== undefined && (
            <p className="mt-2 text-sm font-medium">
              Score: {round.score}/100
            </p>
          )}

          {round.feedback && (
            <p className="mt-2 text-sm">
              Feedback: {round.feedback}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
