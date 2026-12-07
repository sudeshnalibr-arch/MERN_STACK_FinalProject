import Link from "next/link";
import type { Interview } from "../interview.types";

interface InterviewCardProps {
  interview: Interview;
  detailsHref: string;
}

export default function InterviewCard({
  interview,
  detailsHref,
}: InterviewCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{interview.title}</h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Candidate:{" "}
            {typeof interview.candidateId === "string"
              ? interview.candidateId
              : (interview.candidateId?.name ?? "Unknown candidate")}
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize">
          {interview.status.replace("_", " ")}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <p>
          <strong>Date:</strong>{" "}
          {new Date(interview.scheduledAt).toLocaleString()}
        </p>

        <p>
          <strong>Duration:</strong> {interview.duration} minutes
        </p>

        <p>
          <strong>Interview Type:</strong> {interview.interviewType}
        </p>

        <p>
          <strong>Duration:</strong> {interview.duration} minutes
        </p>
      </div>

      {/* Updated Link */}
      <Link
        href={detailsHref}
        className="mt-5 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        View details
      </Link>
    </div>
  );
}
