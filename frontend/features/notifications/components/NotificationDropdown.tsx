"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCheck, X } from "lucide-react";

import { useMarkAllNotificationsRead } from "../hooks/useMarkAllNotificationsRead";
import RecentNotifications from "./RecentNotifications";

interface NotificationDropdownProps {
  onClose: () => void;
}

export default function NotificationDropdown({
  onClose,
}: NotificationDropdownProps) {
  const markAll = useMarkAllNotificationsRead();

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.18 }}
      className="w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-card shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h2 className="font-semibold text-foreground">
            Notifications
          </h2>
          <p className="text-xs text-muted-foreground">
            Your latest updates
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Mark all as read"
            disabled={markAll.isPending}
            onClick={() => markAll.mutate()}
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-primary disabled:opacity-50"
          >
            <CheckCheck size={18} />
          </button>

          <button
            type="button"
            title="Close notifications"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <RecentNotifications />

      <div className="border-t border-border p-3 text-center">
        <Link
          href="/notifications"
          onClick={onClose}
          className="text-sm font-medium text-primary transition hover:underline"
        >
          View all notifications
        </Link>
      </div>
    </motion.div>
  );
}