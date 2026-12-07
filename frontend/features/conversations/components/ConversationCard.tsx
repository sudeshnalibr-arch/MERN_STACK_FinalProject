
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import type { Conversation } from "../conversation.types";

interface ConversationCardProps {
  conversation: Conversation;
  currentUserId: string;
  detailsBasePath?: string;
}

export default function ConversationCard({
  conversation,
  currentUserId,
  detailsBasePath = "/chat",
}: ConversationCardProps) {
  const otherParticipant = conversation.participants.find(
    (participant) => participant._id !== currentUserId
  );

  const displayName =
    conversation.type === "group"
      ? conversation.title || "Group conversation"
      : otherParticipant?.name || "Unknown user";

  const lastMessage = conversation.lastMessage?.content || "No messages yet";

  const lastMessageTime = conversation.lastMessageAt
    ? formatDistanceToNow(new Date(conversation.lastMessageAt), {
        addSuffix: true,
      })
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <Link
        href={`${detailsBasePath}/${conversation._id}`}
        className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-muted"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
          {displayName.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-semibold text-foreground">
              {displayName}
            </h3>

            {lastMessageTime && (
              <span className="shrink-0 text-xs text-muted-foreground">
                {lastMessageTime}
              </span>
            )}
          </div>

          <p className="truncate text-sm text-muted-foreground">
            {lastMessage}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
