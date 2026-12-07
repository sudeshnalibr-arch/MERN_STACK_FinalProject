
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { markConversationAsRead } from "../messages.api";
import { messageKeys } from "../messages.keys";
import { conversationKeys } from "@/features/conversations/conversation.keys";
import { connectSocket } from "@/lib/socket";

export const useMarkConversationRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversationId: string) => {
      // First, update the database through the REST API.
      const result = await markConversationAsRead(conversationId);

      // Then notify the backend through Socket.IO.
      // The backend will broadcast chat:conversation-read
      // to everyone in this conversation room.
      const socket = connectSocket();

      socket.emit("chat:read-conversation", {
        conversationId,
      });

      return result;
    },

    onSuccess: async (_, conversationId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: messageKeys.conversationPrefix(conversationId),
        }),

        queryClient.invalidateQueries({
          queryKey: conversationKeys.lists(),
        }),
      ]);
    },
  });
};
