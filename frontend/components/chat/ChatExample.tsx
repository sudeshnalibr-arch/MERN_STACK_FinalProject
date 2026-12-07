"use client";

import { useEffect } from "react";
import useSocket from "@/hooks/useSocket";

export default function ChatExample() {
  const { socket, isConnected, emit } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: {
      text: string;
      senderId: string;
    }) => {
      console.log("New message:", message);
    };

    socket.on("new-message", handleNewMessage);

    return () => {
      socket.off("new-message", handleNewMessage);
    };
  }, [socket]);

  const sendMessage = () => {
    emit("send-message", {
      conversationId: "conversation-123",
      text: "Hello!",
    });
  };

  return (
    <div>
      <p>
        Connection: {isConnected ? "Connected" : "Disconnected"}
      </p>

      <button
        type="button"
        onClick={sendMessage}
        disabled={!isConnected}
        className="rounded-xl bg-emerald-600 px-5 py-2.5 text-white disabled:opacity-50"
      >
        Send Message
      </button>
    </div>
  );
}