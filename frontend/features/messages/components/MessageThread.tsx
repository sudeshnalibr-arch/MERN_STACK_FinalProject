"use client";

import { useEffect } from "react";

import { useMessages } from "../hooks/useMessages";
import { useMarkConversationRead } from "../hooks/useMarkConversationRead";

import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";

interface MessageThreadProps {
  conversationId: string;
  currentUserId: string;
}

export default function MessageThread({
  conversationId,
  currentUserId,
}: MessageThreadProps) {
  const { data, isLoading, isError } = useMessages(
    conversationId,
    {
      page: 1,
      limit: 30,
    }
  );

  const markReadMutation = useMarkConversationRead();

  // Mark incoming messages as read when the conversation opens.
  useEffect(() => {
    if (conversationId) {
      markReadMutation.mutate(conversationId);
    }
  }, [conversationId]);

  if (isLoading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading messages...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30">
        Unable to load messages. Please try again.
      </div>
    );
  }

  return (
    <div className="flex h-[650px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-[#F8F9E9] shadow-sm dark:border-slate-800 dark:bg-slate-950">
      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <MessageList
          messages={data?.messages ?? []}
          currentUserId={currentUserId}
        />
      </div>

      {/* Composer */}
      <MessageComposer conversationId={conversationId} />
    </div>
  );
}