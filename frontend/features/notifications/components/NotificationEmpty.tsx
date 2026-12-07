"use client";

import { motion } from "framer-motion";
import { Bell } from "lucide-react";

export default function NotificationEmpty() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Bell size={28} />
      </div>

      <h3 className="font-semibold text-foreground">
        You're all caught up!
      </h3>

      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        You don't have any notifications right now. We'll let you know when
        something important happens.
      </p>
    </motion.div>
  );
}