
"use client";

import { useState } from "react";

import { useSendMessage } from "../hooks/useSendMessage";

interface MessageComposerProps {
  conversationId: string;
  disabled?: boolean;
}

export default function MessageComposer({
  conversationId,
  disabled = false,
}: MessageComposerProps) {
  const [content, setContent] = useState("");

  const sendMessageMutation = useSendMessage();

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || sendMessageMutation.isPending || disabled) {
      return;
    }

    sendMessageMutation.mutate(
      {
        conversationId,
        content: trimmedContent,
      },
      {
        onSuccess: () => {
          setContent("");
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t bg-card p-4"
    >
      <div className="flex items-end gap-3">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={2}
          maxLength={5000}
          disabled={disabled || sendMessageMutation.isPending}
          placeholder="Write a message..."
          className="min-h-12 flex-1 resize-none rounded-xl border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />

        <button
          type="submit"
          disabled={
            disabled ||
            sendMessageMutation.isPending ||
            !content.trim()
          }
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {sendMessageMutation.isPending ? "Sending..." : "Send"}
        </button>
      </div>

      {sendMessageMutation.isError && (
        <p className="mt-2 text-sm text-red-600">
          Unable to send your message. Please try again.
        </p>
      )}
    </form>
  );
}
