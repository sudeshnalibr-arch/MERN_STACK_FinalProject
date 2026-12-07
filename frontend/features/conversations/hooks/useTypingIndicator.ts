
"use client";

import { useCallback, useEffect, useState } from "react";

import { getSocket } from "@/lib/socket";

interface TypingPayload {
  conversationId: string;
  userId: string;
  isTyping?: boolean;
}

interface Props {
  conversationId: string;
  currentUserId: string;
}

export function useTypingIndicator({
  conversationId,
  currentUserId,
}: Props) {
  const [typingUserId, setTypingUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!conversationId) return;

    const socket = getSocket();

    const handleTyping = (payload: TypingPayload) => {
      if (
        payload.conversationId !== conversationId ||
        payload.userId === currentUserId
      ) {
        return;
      }

      setTypingUserId(payload.userId);
    };

    const handleStoppedTyping = (payload: TypingPayload) => {
      if (
        payload.conversationId !== conversationId ||
        payload.userId === currentUserId
      ) {
        return;
      }

      setTypingUserId(null);
    };

    socket.on("chat:user-typing", handleTyping);
    socket.on("chat:user-stop-typing", handleStoppedTyping);

    return () => {
      socket.off("chat:user-typing", handleTyping);
      socket.off("chat:user-stop-typing", handleStoppedTyping);
    };
  }, [conversationId, currentUserId]);

  const startTyping = useCallback(() => {
    getSocket().emit("chat:typing", { conversationId });
  }, [conversationId]);

  const stopTyping = useCallback(() => {
    getSocket().emit("chat:stop-typing", { conversationId });
  }, [conversationId]);

  return {
    typingUserId,
    startTyping,
    stopTyping,
  };
}
