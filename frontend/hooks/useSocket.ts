
"use client";

import { useCallback, useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import {
  connectSocket,
  getSocket,
} from "@/lib/socket";

type UseSocketOptions = {
  enabled?: boolean;
  autoConnect?: boolean;
};

export default function useSocket({
  enabled = true,
  autoConnect = true,
}: UseSocketOptions = {}) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const socketInstance = getSocket();

    setSocket(socketInstance);
    setIsConnected(socketInstance.connected);

    const handleConnect = () => {
      setIsConnected(true);
      console.log("Socket connected:", socketInstance.id);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      console.log("Socket disconnected");
    };

    const handleConnectError = (error: Error) => {
      setIsConnected(false);
      console.error("Socket connection error:", error.message);
    };

    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);
    socketInstance.on("connect_error", handleConnectError);

    if (autoConnect && !socketInstance.connected) {
      connectSocket();
    }

    return () => {
      socketInstance.off("connect", handleConnect);
      socketInstance.off("disconnect", handleDisconnect);
      socketInstance.off("connect_error", handleConnectError);
    };
  }, [enabled, autoConnect]);

  const emit = useCallback(
    (event: string, ...args: unknown[]) => {
      const socketInstance = getSocket();

      if (!socketInstance.connected) {
        console.warn("Cannot emit: Socket is not connected.");
        return;
      }

      socketInstance.emit(event, ...args);
    },
    []
  );

  const on = useCallback(
    (event: string, callback: (...args: any[]) => void) => {
      const socketInstance = getSocket();

      socketInstance.on(event, callback);

      return () => {
        socketInstance.off(event, callback);
      };
    },
    []
  );

  return {
    socket,
    isConnected,
    emit,
    on,
  };
}
