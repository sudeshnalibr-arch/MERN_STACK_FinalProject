
import type { Message } from "@/features/messages/messages.types";
import ReadReceipt from "./ReadReceipt";

interface MessageBubbleProps {
  message: Message;
  currentUserId: string;
}

export default function MessageBubble({
  message,
  currentUserId,
}: MessageBubbleProps) {
  // Get the sender ID whether senderId is a string or populated object.
  const senderId =
    typeof message.senderId === "string"
      ? message.senderId
      : message.senderId?._id;

  // Check whether the current user sent this message.
  const isOwnMessage =
    String(senderId) === String(currentUserId);

  // Check whether someone other than the sender has read the message.
  const isRead =
    isOwnMessage &&
    Array.isArray(message.readBy) &&
    message.readBy.some((readerId) => {
      const normalizedReaderId = String(readerId);
      return normalizedReaderId !== String(senderId);
    });

  return (
    <div
      className={`flex w-full ${
        isOwnMessage ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isOwnMessage
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm">
          {message.content}
        </p>

        <div className="mt-2 flex items-center justify-end gap-2">
          <span className="text-xs opacity-70">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>

          {isOwnMessage && (
            <ReadReceipt isRead={isRead} />
          )}
        </div>
      </div>
    </div>
  );
}
