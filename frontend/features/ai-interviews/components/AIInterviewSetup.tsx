
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import {
  aiInterviewSchema,
  type AIInterviewFormValues,
} from "../ai-interview.schema";

import { useStartAIInterview } from "../hooks/useStartAIInterview";

export default function AIInterviewSetup() {
  const router = useRouter();
  const [skillsText, setSkillsText] = useState("JavaScript, Node.js");

  const startMutation = useStartAIInterview();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AIInterviewFormValues>({
    resolver: zodResolver(aiInterviewSchema),
    defaultValues: {
      jobRole: "",
      experienceLevel: "fresher",
      interviewType: "technical",
      difficulty: "beginner",
      duration: 30,
      skills: ["JavaScript", "Node.js"],
    },
  });

  function onSubmit(values: AIInterviewFormValues) {
    const skills = skillsText
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    startMutation.mutate(
      { settings: { ...values, skills } },
      {
        onSuccess: (interview) => {
          router.push(`/ai-interviews/${interview._id}`);
        },
      }
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-xl border bg-card p-6"
    >
      <div>
        <label className="text-sm font-medium">Job role</label>
        <input
          {...register("jobRole")}
          className="form-input"
          placeholder="e.g. Node.js Developer"
        />
        {errors.jobRole && (
          <p className="form-error">{errors.jobRole.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium">Experience level</label>
        <select {...register("experienceLevel")} className="form-input">
          <option value="fresher">Fresher</option>
          <option value="junior">Junior (1–2 years)</option>
          <option value="mid">Mid-level (3–5 years)</option>
          <option value="senior">Senior (5+ years)</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Interview type</label>
        <select {...register("interviewType")} className="form-input">
          <option value="technical">Technical</option>
          <option value="behavioral">Behavioral</option>
          <option value="mixed">Mixed</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Difficulty</label>
        <select {...register("difficulty")} className="form-input">
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Duration (minutes)</label>
        <input
          type="number"
          min={5}
          max={120}
          {...register("duration", { valueAsNumber: true })}
          className="form-input"
        />
        {errors.duration && (
          <p className="form-error">{errors.duration.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium">
          Skills (comma separated)
        </label>
        <input
          value={skillsText}
          onChange={(event) => setSkillsText(event.target.value)}
          className="form-input"
          placeholder="JavaScript, Node.js, MongoDB"
        />
      </div>

      {startMutation.isError && (
        <p className="form-error">
          Unable to start your AI interview. Please try again.
        </p>
      )}

      <button
        type="submit"
        disabled={startMutation.isPending}
        className="btn-primary disabled:opacity-50"
      >
        {startMutation.isPending
          ? "Preparing interview..."
          : "Start AI interview"}
      </button>
    </form>
  );
}
