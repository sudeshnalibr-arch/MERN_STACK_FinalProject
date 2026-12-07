import { useQuery } from "@tanstack/react-query";

import { getConversations } from "../conversation.api";
import { conversationKeys } from "../conversation.keys";

export function useConversations() {
  return useQuery({
    queryKey: conversationKeys.list(),
    queryFn: getConversations,
  });
}