"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useSubmitInterviewFeedback } from "../hooks/useSubmitInterviewFeedback";

interface InterviewFeedbackFormProps {
  interviewId: string;
}

export default function InterviewFeedbackForm({
  interviewId,
}: InterviewFeedbackFormProps) {
  const mutation = useSubmitInterviewFeedback();

  const [technicalScore, setTechnicalScore] = useState(0);
  const [communicationScore, setCommunicationScore] = useState(0);
  const [problemSolvingScore, setProblemSolvingScore] = useState(0);
  const [overallScore, setOverallScore] = useState(0);
  const [strengths, setStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [comments, setComments] = useState("");
  const [recommendation, setRecommendation] =
    useState<"strong-hire" | "hire" | "hold" | "reject">("hold");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    mutation.mutate({
      interviewId,
      payload: {
        technicalScore,
        communicationScore,
        problemSolvingScore,
        overallScore,
        strengths: strengths
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        weaknesses: weaknesses
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        comments,
        recommendation,
      },
    });
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground";

  return (
    <motion.form
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-border bg-card p-5"
    >
      <h2 className="text-lg font-semibold text-foreground">
        Interview feedback
      </h2>

      {[
        {
          label: "Technical score",
          value: technicalScore,
          setter: setTechnicalScore,
        },
        {
          label: "Communication score",
          value: communicationScore,
          setter: setCommunicationScore,
        },
        {
          label: "Problem-solving score",
          value: problemSolvingScore,
          setter: setProblemSolvingScore,
        },
        {
          label: "Overall score",
          value: overallScore,
          setter: setOverallScore,
        },
      ].map((item) => (
        <div key={item.label}>
          <label className="text-sm font-medium text-foreground">
            {item.label}: {item.value}/10
          </label>

          <input
            type="range"
            min={0}
            max={10}
            value={item.value}
            onChange={(event) =>
              item.setter(Number(event.target.value))
            }
            className="mt-2 w-full accent-primary"
          />
        </div>
      ))}

      <div>
        <label className="text-sm font-medium text-foreground">
          Strengths (one per line)
        </label>
        <textarea
          value={strengths}
          onChange={(event) => setStrengths(event.target.value)}
          rows={3}
          className={inputClass}
          placeholder="Good technical knowledge..."
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground">
          Weaknesses (one per line)
        </label>
        <textarea
          value={weaknesses}
          onChange={(event) => setWeaknesses(event.target.value)}
          rows={3}
          className={inputClass}
          placeholder="Needs improvement in..."
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground">
          Comments
        </label>
        <textarea
          value={comments}
          onChange={(event) => setComments(event.target.value)}
          rows={4}
          className={inputClass}
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground">
          Recommendation
        </label>

        <select
          value={recommendation}
          onChange={(event) =>
            setRecommendation(
              event.target.value as typeof recommendation
            )
          }
          className={inputClass}
        >
          <option value="strong-hire">Strong hire</option>
          <option value="hire">Hire</option>
          <option value="hold">Hold</option>
          <option value="reject">Reject</option>
        </select>
      </div>

      {mutation.isError && (
        <p className="text-sm text-red-500">
          Unable to submit feedback. Check that the interview is completed
          and you are the assigned interviewer.
        </p>
      )}

      {mutation.isSuccess && (
        <p className="text-sm text-primary">
          Feedback submitted successfully.
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {mutation.isPending ? "Submitting..." : "Submit feedback"}
      </button>
    </motion.form>
  );
}