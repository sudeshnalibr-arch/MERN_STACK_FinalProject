"use client";

import ConversationCard from "./ConversationCard";
import { useConversations } from "../hooks/useConversations";

interface ConversationListProps {
  currentUserId: string;
  detailsBasePath: string;
}

export default function ConversationList({
  currentUserId,
  detailsBasePath,
}: ConversationListProps) {
  const { data, isLoading, isError } = useConversations();

  if (isLoading) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        Loading conversations...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4 text-sm text-destructive">
        Could not load conversations. Please try again.
      </div>
    );
  }

  const conversations = data?.conversations ?? [];

  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        No conversations yet. Start a conversation to see it here.
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {conversations.map((conversation) => (
        <ConversationCard
          key={conversation._id}
          conversation={conversation}
          currentUserId={currentUserId}
          detailsBasePath={detailsBasePath}
        />
      ))}
    </div>
  );
}