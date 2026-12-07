"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";

import { useConversation } from "../hooks/useConversation";
import { useMessages } from "@/features/messages/hooks/useMessages";
import { useConversationSocket } from "../hooks/useConversationSocket";
import { useTypingIndicator } from "../hooks/useTypingIndicator";
import { useMarkConversationRead } from "@/features/messages/hooks/useMarkConversationRead";

import ConversationHeader from "./ConversationHeader";
import MessageList from "@/features/conversations/components/MessageList";
import MessageComposer from "@/features/messages/components/MessageComposer";
import TypingIndicator from "@/features/conversations/components/TypingIndicator";
import { useUserPresence } from "../hooks/useUserPresence";

interface ConversationWindowProps {
  conversationId: string;
  currentUserId: string;
}

export default function ConversationWindow({
  conversationId,
  currentUserId,
}: ConversationWindowProps) {
  const {
    data: conversation,
    isLoading: conversationLoading,
    isError: conversationError,
  } = useConversation(conversationId);

  const {
    data: messageData,
    isLoading: messagesLoading,
    isError: messagesError,
  } = useMessages(conversationId, {
    page: 1,
    limit: 30,
  });

  useConversationSocket({ conversationId });

  const { typingUserId, startTyping, stopTyping } = useTypingIndicator({
    conversationId,
    currentUserId,
  });

  const markReadMutation = useMarkConversationRead();

  useEffect(() => {
    if (conversationId && messageData?.messages?.length) {
      markReadMutation.mutate(conversationId);
    }
    // Mark the conversation as read when its messages are loaded or updated.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, messageData?.messages?.length]);

  const participant = useMemo(() => {
    return conversation?.participants.find(
      (item) => item._id !== currentUserId,
    );
  }, [conversation?.participants, currentUserId]);

  const { isOnline } = useUserPresence(participant?._id);

  const participantWithPresence = participant
    ? { ...participant, isOnline }
    : undefined;

  if (conversationLoading || messagesLoading) {
    return (
      <div className="flex h-[75vh] min-h-[500px] items-center justify-center rounded-xl border border-border bg-card">
        <p className="text-sm text-muted-foreground">Loading conversation...</p>
      </div>
    );
  }

  if (conversationError || messagesError || !conversation) {
    return (
      <div className="flex h-[75vh] min-h-[500px] items-center justify-center rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-destructive">
          Unable to load this conversation. Please check your access and try
          again.
        </p>
      </div>
    );
  }

  const messages = messageData?.messages ?? [];

  const typingName =
    participant?._id === typingUserId ? participant.name : "Someone";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-[75vh] min-h-[500px] flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <ConversationHeader
        participant={participantWithPresence}
        title={conversation.title}
        isGroup={conversation.type === "group"}
      />

      <div className="flex-1 overflow-y-auto p-5">
        <MessageList messages={messages} currentUserId={currentUserId} />

        <TypingIndicator isTyping={Boolean(typingUserId)} name={typingName} />
      </div>

      <MessageComposer
        conversationId={conversationId}
        onStartTyping={startTyping}
        onStopTyping={stopTyping}
      />
    </motion.section>
  );
}
