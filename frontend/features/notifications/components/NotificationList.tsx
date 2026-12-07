"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { useNotifications } from "../hooks/useNotifications";
import NotificationItem from "./NotificationItem";
import NotificationEmpty from "./NotificationEmpty";

export default function NotificationList() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError } = useNotifications(page, limit);

  if (isLoading) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        Loading notifications...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="p-6 text-sm text-destructive">
        Unable to load notifications. Please try again.
      </p>
    );
  }

  const notifications = data?.notifications ?? [];
  const totalPages = data?.totalPages ?? 1;

  if (notifications.length === 0 && page === 1) {
    return <NotificationEmpty />;
  }

  return (
    <div>
      <div>
        {notifications.map((notification, index) => (
          <motion.div
            key={notification._id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
          >
            <NotificationItem notification={notification} />
          </motion.div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border px-4 py-3">
        <p className="text-xs text-muted-foreground">
          Page {page} of {totalPages}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-lg border border-border p-2 text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            className="rounded-lg border border-border p-2 text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}