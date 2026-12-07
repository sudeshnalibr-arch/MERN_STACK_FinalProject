
"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface AssessmentTimerProps {
  durationInSeconds: number;
  onTimeUp: () => void;
}

export default function AssessmentTimer({
  durationInSeconds,
  onTimeUp,
}: AssessmentTimerProps) {
  const [remaining, setRemaining] = useState(durationInSeconds);

  const onTimeUpRef = useRef(onTimeUp);
  const hasExpiredRef = useRef(false);

  // Keep the latest callback without restarting the timer.
  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  // Reset timer when the supplied duration changes.
  useEffect(() => {
    setRemaining(durationInSeconds);
    hasExpiredRef.current = false;
  }, [durationInSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      if (!hasExpiredRef.current) {
        hasExpiredRef.current = true;
        onTimeUpRef.current();
      }

      return;
    }

    const timerId = window.setTimeout(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [remaining]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  const isUrgent = remaining <= 60;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-lg border px-4 py-2 font-mono font-semibold ${
        isUrgent
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-border bg-muted text-foreground"
      }`}
    >
      <span className="mr-2 font-sans text-sm">
        Time left:
      </span>

      <span aria-live="off" className="tabular-nums">
        {String(minutes).padStart(2, "0")}:
        {String(seconds).padStart(2, "0")}
      </span>
    </motion.div>
  );
}
