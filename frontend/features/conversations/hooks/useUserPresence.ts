
"use client";

import { useEffect, useState } from "react";
import { connectSocket } from "@/lib/socket";

interface PresencePayload {
  userId: string;
  isOnline: boolean;
}

interface OnlineUsersPayload {
  userIds: string[];
}

export function useUserPresence(userId?: string) {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const socket = connectSocket();

    const handleOnline = (payload: PresencePayload) => {
      if (payload.userId === userId) {
        setIsOnline(true);
      }
    };

    const handleOffline = (payload: PresencePayload) => {
      if (payload.userId === userId) {
        setIsOnline(false);
      }
    };

    const handleOnlineUsers = (payload: OnlineUsersPayload) => {
      setIsOnline(payload.userIds.includes(userId));
    };

    const requestOnlineUsers = () => {
      socket.emit("presence:get-online-users");
    };

    socket.on("presence:user-online", handleOnline);
    socket.on("presence:user-offline", handleOffline);
    socket.on("presence:online-users", handleOnlineUsers);
    socket.on("connect", requestOnlineUsers);

    // The socket may already be connected by the notification feature.
    if (socket.connected) {
      requestOnlineUsers();
    }

    return () => {
      socket.off("presence:user-online", handleOnline);
      socket.off("presence:user-offline", handleOffline);
      socket.off("presence:online-users", handleOnlineUsers);
      socket.off("connect", requestOnlineUsers);
    };
  }, [userId]);

  return { isOnline };
}
