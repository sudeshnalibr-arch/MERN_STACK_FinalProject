
"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { connectSocket } from "@/lib/socket";
import { notificationKeys } from "../notification.keys";

import type {
  AppNotification,
  NotificationListResponse,
} from "../notification.types";

export function useNotificationSocket() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = connectSocket();

    const handleConnect = () => {
      console.log("Notification socket connected:", socket.id);
    };

    const handleConnectError = (error: Error) => {
      console.error(
        "Notification socket connection error:",
        error.message
      );
    };

    const handleNewNotification = (
      payload: AppNotification | { notification: AppNotification }
    ) => {
      console.log("NEW NOTIFICATION EVENT RECEIVED:", payload);

      const notification =
        "notification" in payload
          ? payload.notification
          : payload;

      queryClient.setQueriesData<NotificationListResponse>(
        { queryKey: notificationKeys.lists() },
        (oldData) => {
          if (!oldData) return oldData;

          const alreadyExists = oldData.notifications.some(
            (item) => item._id === notification._id
          );

          if (alreadyExists) return oldData;

          return {
            ...oldData,
            notifications: [
              notification,
              ...oldData.notifications,
            ],
            total: oldData.total + 1,
          };
        }
      );

      queryClient.invalidateQueries({
        queryKey: notificationKeys.lists(),
      });
    };

    const handleUnreadCount = (
      payload: number | { unreadCount: number }
    ) => {
      console.log("UNREAD COUNT EVENT RECEIVED:", payload);

      const count =
        typeof payload === "number"
          ? payload
          : payload.unreadCount;

      queryClient.setQueryData(
        notificationKeys.unreadCount(),
        count
      );
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("notification:new", handleNewNotification);
    socket.on("notification:unread-count", handleUnreadCount);

    // Handle an already-connected shared socket.
    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("notification:new", handleNewNotification);
      socket.off("notification:unread-count", handleUnreadCount);
    };
  }, [queryClient]);
}
