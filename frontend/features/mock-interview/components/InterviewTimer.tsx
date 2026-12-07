"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface InterviewTimerProps {
  startedAt: string | Date | null;
  isRunning: boolean;
  onTimeUpdate?: (seconds: number) => void;
}

export default function InterviewTimer({
  startedAt,
  isRunning,
  onTimeUpdate,
}: InterviewTimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      setElapsedSeconds(0);
      return;
    }

    const startTime = new Date(startedAt).getTime();

    if (Number.isNaN(startTime)) {
      setElapsedSeconds(0);
      return;
    }

    const updateElapsedTime = () => {
      const elapsed = Math.max(
        0,
        Math.floor((Date.now() - startTime) / 1000)
      );

      setElapsedSeconds(elapsed);
      onTimeUpdate?.(elapsed);
    };

    // Calculate immediately when the component mounts.
    updateElapsedTime();

    if (!isRunning) return;

    const intervalId = window.setInterval(updateElapsedTime, 1000);

    return () => window.clearInterval(intervalId);
  }, [startedAt, isRunning, onTimeUpdate]);

  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  const formattedTime = [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":");

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2">
      <Clock
        size={18}
        className="text-muted-foreground"
      />

      <div>
        <p className="text-xs text-muted-foreground">
          Elapsed time
        </p>

        <p className="font-mono text-lg font-semibold tabular-nums text-foreground">
          {formattedTime}
        </p>
      </div>

      <span
        className={`ml-2 h-2 w-2 rounded-full ${
          isRunning ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"
        }`}
      />
    </div>
  );
}