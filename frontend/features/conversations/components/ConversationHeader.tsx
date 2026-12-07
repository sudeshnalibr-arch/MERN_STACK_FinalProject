
"use client";

import type { ConversationParticipant } from "../conversation.types";

interface ConversationHeaderProps {
  participant?: ConversationParticipant;
  title?: string | null;
  isGroup?: boolean;
}

export default function ConversationHeader({
  participant,
  title,
  isGroup = false,
}: ConversationHeaderProps) {
  const displayName = isGroup
    ? title || "Group conversation"
    : participant?.name || "Unknown user";

  return (
    <header className="flex items-center gap-3 border-b border-border bg-card px-5 py-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-semibold text-primary">
        {!isGroup && participant?.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={participant.profileImage}
            alt={displayName}
            className="h-full w-full object-cover"
          />
        ) : (
          displayName.charAt(0).toUpperCase()
        )}
      </div>

      <div className="min-w-0">
        <h2 className="truncate font-semibold text-foreground">
          {displayName}
        </h2>

        <p className="text-xs text-muted-foreground">
          {isGroup
            ? "Group conversation"
            : participant?.isOnline
              ? "Online"
              : "Offline"}
        </p>
      </div>
    </header>
  );
}
