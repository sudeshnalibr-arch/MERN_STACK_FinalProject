
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useCreateConversation } from "../hooks/useCreateConversation";

export default function NewConversationDialog() {
  const [participantId, setParticipantId] = useState("");

  const router = useRouter();
  const mutation = useCreateConversation();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedParticipantId = participantId.trim();

    if (!trimmedParticipantId) return;

    mutation.mutate(
      {
        participants: [trimmedParticipantId],
        type: "direct",
      },
      {
        onSuccess: (conversation) => {
          router.push(`/recruiter/messages/${conversation._id}`);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border p-5">
      <h2 className="font-semibold">New conversation</h2>

      <div>
        <label className="text-sm font-medium">Participant ID</label>
        <input
          value={participantId}
          onChange={(event) => setParticipantId(event.target.value)}
          className="form-input"
          placeholder="Enter user ID"
        />
      </div>

      {mutation.isError && (
        <p className="form-error">Unable to create conversation.</p>
      )}

      <button
        type="submit"
        disabled={!participantId.trim() || mutation.isPending}
        className="btn-primary disabled:opacity-50"
      >
        {mutation.isPending ? "Creating..." : "Start conversation"}
      </button>
    </form>
  );
}
