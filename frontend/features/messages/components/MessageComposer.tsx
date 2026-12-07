
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";

import { useSendMessage } from "../hooks/useSendMessage";

interface MessageComposerProps {
  conversationId: string;
  onStartTyping?: () => void;
  onStopTyping?: () => void;
}

export default function MessageComposer({
  conversationId,
  onStartTyping,
  onStopTyping,
}: MessageComposerProps) {
  const [content, setContent] = useState("");
  const sendMessageMutation = useSendMessage();

  useEffect(() => {
    if (!content.trim()) return;

    const timeout = window.setTimeout(() => {
      onStopTyping?.();
    }, 1200);

    return () => window.clearTimeout(timeout);
  }, [content, onStopTyping]);

  const handleChange = (value: string) => {
    setContent(value);

    if (value.trim()) {
      onStartTyping?.();
    } else {
      onStopTyping?.();
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || sendMessageMutation.isPending) return;

    sendMessageMutation.mutate(
      {
        conversationId,
        content: trimmedContent,
        messageType: "text",
      },
      {
        onSuccess: () => {
          setContent("");
          onStopTyping?.();
        },
      }
    );
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      const form = event.currentTarget.form;
      form?.requestSubmit();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-t border-border bg-card p-4"
    >
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        <textarea
          value={content}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => onStopTyping?.()}
          placeholder="Type your message..."
          maxLength={5000}
          rows={2}
          className="min-h-12 max-h-32 flex-1 resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <button
          type="submit"
          disabled={!content.trim() || sendMessageMutation.isPending}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Send message"
        >
          {sendMessageMutation.isPending ? (
            <span className="text-xs">...</span>
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>

      {sendMessageMutation.isError && (
        <p className="mt-2 text-xs text-destructive">
          Message could not be sent. Please try again.
        </p>
      )}

      <p className="mt-2 text-right text-xs text-muted-foreground">
        Press Enter to send · Shift + Enter for a new line
      </p>
    </motion.div>
  );
}
