"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  interviewFeedbackSchema,
  type InterviewFeedbackFormValues,
} from "../interview-feedback.schema";

import { useSubmitFeedback } from "../hooks/useSubmitFeedback";
import FeedbackRating from "./FeedbackRating";

interface FeedbackFormProps {
  interviewId: string;
  onSuccess?: () => void;
}

export default function FeedbackForm({
  interviewId,
  onSuccess,
}: FeedbackFormProps) {
  const mutation = useSubmitFeedback();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InterviewFeedbackFormValues>({
    resolver: zodResolver(interviewFeedbackSchema),
    defaultValues: {
      overallRating: 3,
      technicalRating: 3,
      communicationRating: 3,
      problemSolvingRating: 3,
      skillRatings: [],
      strengths: [],
      weaknesses: [],
      comments: "",
      recommendations: "",
    },
  });

  const ratings = watch();

  function onSubmit(values: InterviewFeedbackFormValues) {
    mutation.mutate(
      {
        interviewId,
        payload: values,
      },
      {
        onSuccess: () => onSuccess?.(),
      }
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-xl border bg-card p-6"
    >
      <div>
        <h2 className="text-xl font-semibold">
          Interviewer Feedback
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Rate the candidate's performance and provide feedback.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FeedbackRating
          label="Overall performance"
          value={ratings.overallRating}
          onChange={(value) =>
            setValue("overallRating", value, { shouldValidate: true })
          }
        />

        <FeedbackRating
          label="Technical knowledge"
          value={ratings.technicalRating}
          onChange={(value) =>
            setValue("technicalRating", value, { shouldValidate: true })
          }
        />

        <FeedbackRating
          label="Communication"
          value={ratings.communicationRating}
          onChange={(value) =>
            setValue("communicationRating", value, { shouldValidate: true })
          }
        />

        <FeedbackRating
          label="Problem solving"
          value={ratings.problemSolvingRating}
          onChange={(value) =>
            setValue("problemSolvingRating", value, { shouldValidate: true })
          }
        />
      </div>

      <div>
        <label className="text-sm font-medium">
          Strengths (comma separated)
        </label>

        <input
          className="form-input"
          placeholder="Problem solving, JavaScript, teamwork"
          onChange={(event) => {
            setValue(
              "strengths",
              event.target.value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
              { shouldValidate: true }
            );
          }}
        />

        {errors.strengths && (
          <p className="form-error">{errors.strengths.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium">
          Areas for improvement (comma separated)
        </label>

        <input
          className="form-input"
          placeholder="Communication, system design"
          onChange={(event) => {
            setValue(
              "weaknesses",
              event.target.value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
            );
          }}
        />
      </div>

      <div>
        <label className="text-sm font-medium">
          Interview comments
        </label>

        <textarea
          {...register("comments")}
          rows={5}
          className="form-input"
          placeholder="Write detailed observations about the candidate..."
        />

        {errors.comments && (
          <p className="form-error">{errors.comments.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium">
          Recommendations
        </label>

        <textarea
          {...register("recommendations")}
          rows={4}
          className="form-input"
          placeholder="What should the candidate improve?"
        />

        {errors.recommendations && (
          <p className="form-error">
            {errors.recommendations.message}
          </p>
        )}
      </div>

      {mutation.isError && (
        <p className="form-error">
          Unable to submit feedback. Please try again.
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="btn-primary disabled:opacity-50"
      >
        {mutation.isPending ? "Submitting..." : "Submit feedback"}
      </button>
    </form>
  );
}