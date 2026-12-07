import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createConversation } from "../conversation.api";
import { conversationKeys } from "../conversation.keys";

export function useCreateConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createConversation,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: conversationKeys.all,
      });
    },
  });
}