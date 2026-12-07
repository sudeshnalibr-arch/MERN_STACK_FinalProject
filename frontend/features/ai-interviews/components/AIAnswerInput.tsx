
"use client";

import { useState } from "react";

interface AIAnswerInputProps {
  isSubmitting: boolean;
  onSubmit: (answer: string) => void;
}

export default function AIAnswerInput({
  isSubmitting,
  onSubmit,
}: AIAnswerInputProps) {
  const [answer, setAnswer] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (answer.trim().length < 5) return;

    onSubmit(answer.trim());
    setAnswer("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block text-sm font-medium">
        Your answer
        <textarea
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          rows={7}
          placeholder="Write your answer here..."
          className="form-input mt-2"
        />
      </label>

      <button
        type="submit"
        disabled={isSubmitting || answer.trim().length < 5}
        className="btn-primary disabled:opacity-50"
      >
        {isSubmitting ? "Submitting..." : "Submit answer"}
      </button>
    </form>
  );
}
