
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sendMessage } from "@/features/messages/messages.api";
import { conversationKeys } from "../conversation.keys";
import type { SendMessageData } from "@/features/messages/messages.types";

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SendMessageData) => sendMessage(payload),

    onSuccess: (message) => {
      const conversationId =
        typeof message.conversationId === "string"
          ? message.conversationId
          : message.conversationId._id;

      queryClient.invalidateQueries({
        queryKey: conversationKeys.messages(conversationId),
      });

      queryClient.invalidateQueries({
        queryKey: conversationKeys.lists(),
      });
    },
  });
}
