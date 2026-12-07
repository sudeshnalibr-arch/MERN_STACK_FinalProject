"use client";

import { Trash2 } from "lucide-react";

import type {
  Message,
  MessageSender,
} from "../messages.types";

import { useDeleteMessage } from "../hooks/useDeleteMessage";

interface MessageBubbleProps {
  message: Message;
  currentUserId: string;
}

export default function MessageBubble({
  message,
  currentUserId,
}: MessageBubbleProps) {
  const deleteMutation = useDeleteMessage();

  const sender =
    typeof message.senderId === "string"
      ? null
      : (message.senderId as MessageSender);

  const senderId =
    typeof message.senderId === "string"
      ? message.senderId
      : message.senderId._id;

  const isOwnMessage = senderId === currentUserId;

  return (
    <div
      className={`flex ${
        isOwnMessage ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
          isOwnMessage
            ? "rounded-br-sm bg-[#CEFBD4] text-gray-900 dark:bg-emerald-900 dark:text-white"
            : "rounded-bl-sm border bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        }`}
      >
        {!isOwnMessage && (
          <p className="mb-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {sender?.name ?? "Unknown user"}
          </p>
        )}

        {message.isDeleted ? (
          <p className="text-sm italic text-gray-500">
            This message was deleted.
          </p>
        ) : (
          <>
            {message.content && (
              <p className="whitespace-pre-wrap break-words text-sm">
                {message.content}
              </p>
            )}

            {message.isEdited && (
              <span className="text-[10px] italic opacity-60">
                Edited
              </span>
            )}
          </>
        )}

        <div className="mt-2 flex items-center justify-end gap-2">
          <span className="text-[10px] text-gray-500 dark:text-gray-400">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>

          {isOwnMessage && !message.isDeleted && (
            <button
              type="button"
              title="Delete message"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (
                  window.confirm(
                    "Are you sure you want to delete this message?"
                  )
                ) {
                  deleteMutation.mutate(message._id);
                }
              }}
              className="rounded p-1 text-gray-500 transition hover:bg-white/50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-slate-700"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}