"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";

import { useUnreadCount } from "../hooks/useUnreadCount";
import { useNotificationSocket } from "../hooks/useNotificationSocket";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);

  const { data: unreadCount = 0 } = useUnreadCount();

  useNotificationSocket();

  return (
    <div className="relative">
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted"
      >
        <motion.span
          animate={{
            rotate: unreadCount > 0 ? [0, -12, 12, -8, 8, 0] : 0,
          }}
          transition={{
            duration: 0.6,
            repeat: unreadCount > 0 ? Infinity : 0,
            repeatDelay: 4,
          }}
        >
          <Bell size={20} />
        </motion.span>

        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />

            <div className="absolute right-0 top-12 z-50">
              <NotificationDropdown onClose={() => setOpen(false)} />
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}