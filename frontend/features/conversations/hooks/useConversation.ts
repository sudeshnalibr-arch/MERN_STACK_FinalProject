import { useQuery } from "@tanstack/react-query";

import { getConversation } from "../conversation.api";
import { conversationKeys } from "../conversation.keys";

export function useConversation(id: string) {
  return useQuery({
    queryKey: conversationKeys.detail(id),
    queryFn: () => getConversation(id),
    enabled: Boolean(id),
  });
}