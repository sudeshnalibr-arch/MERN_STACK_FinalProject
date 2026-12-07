"use client";

import { motion } from "framer-motion";

import { useNotifications } from "../hooks/useNotifications";
import NotificationItem from "./NotificationItem";
import NotificationEmpty from "./NotificationEmpty";

export default function RecentNotifications() {
  const { data, isLoading, isError } = useNotifications(1, 5);

  if (isLoading) {
    return (
      <p className="p-5 text-sm text-muted-foreground">
        Loading notifications...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="p-5 text-sm text-destructive">
        Unable to load notifications.
      </p>
    );
  }

  const notifications = data?.notifications ?? [];

  if (notifications.length === 0) {
    return <NotificationEmpty />;
  }

  return (
    <div>
      <div className="border-b border-border px-4 py-2">
        <p className="text-xs font-medium text-muted-foreground">
          Recent notifications
        </p>
      </div>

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
    </div>
  );
}