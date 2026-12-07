
"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { connectSocket } from "@/lib/socket";
import { messageKeys } from "@/features/messages/messages.keys";
import { conversationKeys } from "../conversation.keys";

import type { Message } from "@/features/messages/messages.types";

interface Props {
  conversationId: string;
}

interface ConversationReadPayload {
  conversationId: string;
  userId: string;
  modifiedCount: number;
  readAt: string;
}

interface MessageReadPayload {
  conversationId: string;
  messageId: string;
  userId: string;
  readAt: string;
}

export function useConversationSocket({ conversationId }: Props) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!conversationId) return;

    const socket = connectSocket();

    const joinConversation = () => {
      socket.emit(
        "chat:join",
        { conversationId },
        (response: { success: boolean; message?: string }) => {
          if (!response?.success) {
            console.error(
              "Could not join conversation:",
              response?.message
            );
          } else {
            console.log("Joined conversation:", conversationId);
          }
        }
      );
    };

    // Handle incoming messages.
    const handleNewMessage = (message: Message) => {
      const receivedConversationId =
        typeof message.conversationId === "string"
          ? message.conversationId
          : message.conversationId?._id;

      if (receivedConversationId !== conversationId) return;

      console.log("New message received:", message);

      queryClient.invalidateQueries({
        queryKey: messageKeys.conversationPrefix(conversationId),
      });

      queryClient.invalidateQueries({
        queryKey: conversationKeys.lists(),
      });
    };

    // Handle conversation-wide read receipts.
    const handleConversationRead = (
      receipt: ConversationReadPayload
    ) => {
      if (receipt.conversationId !== conversationId) return;

      console.log("Conversation read receipt received:", receipt);

      // Fetch the latest readBy values from the database.
      queryClient.invalidateQueries({
        queryKey: messageKeys.conversationPrefix(conversationId),
      });

      queryClient.invalidateQueries({
        queryKey: conversationKeys.lists(),
      });
    };

    // Handle individual message read receipts.
    const handleMessageRead = (receipt: MessageReadPayload) => {
      if (receipt.conversationId !== conversationId) return;

      console.log("Message read receipt received:", receipt);

      queryClient.invalidateQueries({
        queryKey: messageKeys.conversationPrefix(conversationId),
      });
    };

    socket.on("connect", joinConversation);
    socket.on("chat:new-message", handleNewMessage);
    socket.on("chat:conversation-read", handleConversationRead);
    socket.on("chat:read-receipt", handleMessageRead);

    // Join immediately if already connected.
    if (socket.connected) {
      joinConversation();
    }

    return () => {
      if (socket.connected) {
        socket.emit("chat:leave", { conversationId });
      }

      socket.off("connect", joinConversation);
      socket.off("chat:new-message", handleNewMessage);
      socket.off("chat:conversation-read", handleConversationRead);
      socket.off("chat:read-receipt", handleMessageRead);
    };
  }, [conversationId, queryClient]);
}
