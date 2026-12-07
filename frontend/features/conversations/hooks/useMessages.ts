import { useQuery } from "@tanstack/react-query";
import { getMessages } from "@/features/messages/messages.api";
import { conversationKeys } from "../conversation.keys";

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: conversationKeys.messages(conversationId),

    queryFn: () => getMessages(conversationId),

    enabled: Boolean(conversationId),
  });
}