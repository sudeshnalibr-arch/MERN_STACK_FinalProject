
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { markMessagesRead } from "../conversation.api";
import { conversationKeys } from "../conversation.keys";

export function useMarkMessagesRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) =>
      markMessagesRead(conversationId),

    onSuccess: (_, conversationId) => {
      queryClient.invalidateQueries({
        queryKey: conversationKeys.messages(conversationId),
      });

      queryClient.invalidateQueries({
        queryKey: conversationKeys.list(),
      });
    },
  });
}
