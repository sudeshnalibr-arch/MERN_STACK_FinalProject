"use client";

import { motion } from "framer-motion";
import { Bell, Briefcase, CalendarDays, MessageCircle, ClipboardList } from "lucide-react";
import { useRouter } from "next/navigation";

import { useMarkNotificationRead } from "../hooks/useMarkNotificationRead";
import type { AppNotification } from "../notification.types";

interface NotificationItemProps {
  notification: AppNotification;
}

function getNotificationIcon(type: AppNotification["type"]) {
  switch (type) {
    case "application":
    case "job":
      return Briefcase;

    case "interview":
      return CalendarDays;

    case "message":
      return MessageCircle;

    case "assessment":
      return ClipboardList;

    default:
      return Bell;
  }
}

function formatNotificationDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

export default function NotificationItem({
  notification,
}: NotificationItemProps) {
  const router = useRouter();
  const markRead = useMarkNotificationRead();

  const Icon = getNotificationIcon(notification.type);

  const handleClick = async () => {
    if (!notification.isRead) {
      try {
        await markRead.mutateAsync(notification._id);
      } catch (error) {
        console.error("Unable to mark notification as read:", error);
      }
    }

    router.push(notification.link || "/notifications");
  };

  return (
    <motion.button
      type="button"
      whileHover={{ backgroundColor: "var(--muted)" }}
      whileTap={{ scale: 0.99 }}
      onClick={handleClick}
      className={`flex w-full items-start gap-3 border-b border-border p-4 text-left transition-colors ${
        !notification.isRead ? "bg-primary/5" : "bg-card"
      }`}
    >
      <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            {notification.title}
          </p>

          {!notification.isRead && (
            <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
          )}
        </div>

        <p className="mt-1 text-sm text-muted-foreground">
          {notification.message}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          {formatNotificationDate(notification.createdAt)}
        </p>
      </div>

      {!notification.isRead && (
        <span className="sr-only">Unread</span>
      )}
    </motion.button>
  );
}