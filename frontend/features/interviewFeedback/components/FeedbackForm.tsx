
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Save,
  ClipboardList,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

import { useCreateFeedback } from "../hooks/useFeedbackMutations";

import type {
  FeedbackScores,
  HiringRecommendation,
  InterviewFeedbackFormValues,
} from "../interviewFeedback.types";

interface CompletedInterview {
  _id: string;
  title: string;
  scheduledAt: string;
  candidateName?: string;
  jobTitle?: string;
}

interface FeedbackFormProps {
  completedInterviews: CompletedInterview[];
  existingFeedbackInterviewIds?: string[];
  onSuccess?: () => void;
}

const initialScores: FeedbackScores = {
  technicalSkills: 0,
  communicationSkills: 0,
  problemSolving: 0,
  confidence: 0,
};

const initialInternalEvaluation = {
  hiringRecommendation: "" as HiringRecommendation | "",
  recruiterNotes: "",
  internalComments: "",
};

export default function FeedbackForm({
  completedInterviews,
  existingFeedbackInterviewIds = [],
  onSuccess,
}: FeedbackFormProps) {
  const createMutation = useCreateFeedback();

  const [interviewId, setInterviewId] = useState("");

  const [scores, setScores] =
    useState<FeedbackScores>(initialScores);

  const [strengths, setStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [improvementSuggestions, setImprovementSuggestions] =
    useState("");

  // Recruiter-only evaluation fields
  const [hiringRecommendation, setHiringRecommendation] =
    useState<HiringRecommendation | "">("");

  const [recruiterNotes, setRecruiterNotes] = useState("");
  const [internalComments, setInternalComments] = useState("");

  const availableInterviews = completedInterviews.filter(
    (interview) =>
      !existingFeedbackInterviewIds.includes(interview._id),
  );

  const handleScoreChange = (
    field: keyof FeedbackScores,
    value: number,
  ) => {
    setScores((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setInterviewId("");
    setScores(initialScores);
    setStrengths("");
    setWeaknesses("");
    setImprovementSuggestions("");

    setHiringRecommendation("");
    setRecruiterNotes("");
    setInternalComments("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!interviewId) {
      toast.error("Please select a completed interview");
      return;
    }

    const payload: InterviewFeedbackFormValues = {
      interviewId,
      scores,
      strengths: strengths.trim(),
      weaknesses: weaknesses.trim(),
      improvementSuggestions: improvementSuggestions.trim(),

      // These fields are private and intended for recruiter/admin.
      internalEvaluation: {
        ...(hiringRecommendation
          ? { hiringRecommendation }
          : {}),
        recruiterNotes: recruiterNotes.trim(),
        internalComments: internalComments.trim(),
      },
    };

    try {
      await createMutation.mutateAsync(payload);

      toast.success("Interview feedback saved successfully");

      resetForm();
      onSuccess?.();
    } catch (error) {
      console.error("Create feedback error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save feedback",
      );
    }
  };

  const scoreFields: {
    key: keyof FeedbackScores;
    label: string;
  }[] = [
    { key: "technicalSkills", label: "Technical Skills" },
    { key: "communicationSkills", label: "Communication Skills" },
    { key: "problemSolving", label: "Problem Solving" },
    { key: "confidence", label: "Confidence" },
  ];

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-border bg-card p-5"
    >
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />

          <h2 className="text-xl font-semibold text-foreground">
            Interview Evaluation
          </h2>
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          Evaluate the candidate's performance and provide your
          recommendation to the recruiter.
        </p>
      </div>

      {/* Interview Selection */}
      <div className="space-y-2">
        <label
          htmlFor="interviewId"
          className="text-sm font-medium text-foreground"
        >
          Select Completed Interview
        </label>

        <select
          id="interviewId"
          value={interviewId}
          onChange={(event) => setInterviewId(event.target.value)}
          required
          disabled={availableInterviews.length === 0}
          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">
            {availableInterviews.length === 0
              ? "No interviews available for feedback"
              : "Choose an interview"}
          </option>

          {availableInterviews.map((interview) => (
            <option key={interview._id} value={interview._id}>
              {interview.title}
              {interview.candidateName
                ? ` — ${interview.candidateName}`
                : ""}
              {interview.jobTitle
                ? ` (${interview.jobTitle})`
                : ""}
              {" — "}
              {new Date(interview.scheduledAt).toLocaleDateString()}
            </option>
          ))}
        </select>

        {availableInterviews.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Completed interviews will appear here when available
            and when they do not already have a feedback record.
          </p>
        )}
      </div>

      {/* Candidate-facing evaluation */}
      <section className="space-y-5 rounded-xl border border-border p-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Candidate Performance Evaluation
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            This evaluation may be shared with the candidate by the recruiter.
          </p>
        </div>

        {/* Scores */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">
            Performance Scores
          </h4>

          <div className="grid gap-5 sm:grid-cols-2">
            {scoreFields.map((field) => (
              <div key={field.key} className="space-y-2">
                <label
                  htmlFor={field.key}
                  className="text-sm font-medium text-foreground"
                >
                  {field.label}
                </label>

                <div className="flex items-center gap-3">
                  <input
                    id={field.key}
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={scores[field.key]}
                    onChange={(event) =>
                      handleScoreChange(
                        field.key,
                        Number(event.target.value),
                      )
                    }
                    className="w-full accent-primary"
                  />

                  <span className="w-12 text-right font-semibold text-primary">
                    {scores[field.key]}/10
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths */}
        <div className="space-y-2">
          <label
            htmlFor="strengths"
            className="text-sm font-medium text-foreground"
          >
            Strengths
          </label>

          <textarea
            id="strengths"
            value={strengths}
            onChange={(event) => setStrengths(event.target.value)}
            rows={3}
            maxLength={3000}
            placeholder="Describe the candidate's strengths..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Weaknesses */}
        <div className="space-y-2">
          <label
            htmlFor="weaknesses"
            className="text-sm font-medium text-foreground"
          >
            Areas for Improvement
          </label>

          <textarea
            id="weaknesses"
            value={weaknesses}
            onChange={(event) => setWeaknesses(event.target.value)}
            rows={3}
            maxLength={3000}
            placeholder="Describe areas where the candidate needs improvement..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Improvement Suggestions */}
        <div className="space-y-2">
          <label
            htmlFor="improvementSuggestions"
            className="text-sm font-medium text-foreground"
          >
            Improvement Suggestions
          </label>

          <textarea
            id="improvementSuggestions"
            value={improvementSuggestions}
            onChange={(event) =>
              setImprovementSuggestions(event.target.value)
            }
            rows={3}
            maxLength={3000}
            placeholder="Provide constructive suggestions for improvement..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </section>

      {/* Recruiter-only evaluation */}
      <section className="space-y-5 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <LockKeyhole className="h-5 w-5 text-primary" />
          </div>

          <div>
            <h3 className="text-base font-semibold text-foreground">
              Private Feedback for Recruiter
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              This section is visible only to the recruiter and admin.
              It will not be shared with the candidate when feedback is released.
            </p>
          </div>
        </div>

        {/* Hiring Recommendation */}
        <div className="space-y-2">
          <label
            htmlFor="hiringRecommendation"
            className="text-sm font-medium text-foreground"
          >
            Hiring Recommendation
          </label>

          <select
            id="hiringRecommendation"
            value={hiringRecommendation}
            onChange={(event) =>
              setHiringRecommendation(
                event.target.value as HiringRecommendation | "",
              )
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Select a recommendation</option>
            <option value="strong-hire">Strong Hire</option>
            <option value="hire">Hire</option>
            <option value="hold">Hold</option>
            <option value="reject">Reject</option>
          </select>
        </div>

        {/* Recruiter Notes */}
        <div className="space-y-2">
          <label
            htmlFor="recruiterNotes"
            className="text-sm font-medium text-foreground"
          >
            Recruiter Notes
          </label>

          <textarea
            id="recruiterNotes"
            value={recruiterNotes}
            onChange={(event) => setRecruiterNotes(event.target.value)}
            rows={3}
            maxLength={3000}
            placeholder="Add confidential notes to help the recruiter make a decision..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Internal Comments */}
        <div className="space-y-2">
          <label
            htmlFor="internalComments"
            className="text-sm font-medium text-foreground"
          >
            Internal Comments
          </label>

          <textarea
            id="internalComments"
            value={internalComments}
            onChange={(event) => setInternalComments(event.target.value)}
            rows={3}
            maxLength={3000}
            placeholder="Add any additional confidential observations for the recruitment team..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </section>

      {/* Save */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={
          createMutation.isPending ||
          !interviewId ||
          availableInterviews.length === 0
        }
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        {createMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}

        Save Feedback
      </motion.button>
    </motion.form>
  );
}
