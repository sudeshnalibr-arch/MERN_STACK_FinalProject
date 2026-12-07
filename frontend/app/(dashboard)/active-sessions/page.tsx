"use client";

import { useState } from "react";
import {
  Monitor,
  Smartphone,
  Tablet,
  MapPin,
  Clock,
  ShieldCheck,
  LogOut,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios";

interface UserSession {
  _id: string;
  deviceName: string;
  browser: string;
  operatingSystem: string;
  ipAddress?: string;
  location?: string;
  loginAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

interface SessionListResponse {
  success: boolean;
  message: string;
  data: UserSession[];
}

interface ApiResponse {
  success: boolean;
  message: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function getErrorMessage(error: unknown) {
  const axiosError = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return (
    axiosError.response?.data?.message ||
    axiosError.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(date: string) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString();
}

function getDeviceIcon(deviceName: string) {
  const device = deviceName.toLowerCase();

  if (device.includes("mobile") || device.includes("phone")) {
    return Smartphone;
  }

  if (device.includes("tablet") || device.includes("ipad")) {
    return Tablet;
  }

  return Monitor;
}

export default function ActiveSessionsPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  // Fetch all active sessions belonging to the logged-in user.
  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["active-sessions"],
    queryFn: async () => {
      const response = await axiosInstance.get<SessionListResponse>(
        "/sessions"
      );

      return response.data.data;
    },
  });

  // Revoke one session.
  const revokeSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await axiosInstance.delete<ApiResponse>(
        `/sessions/${sessionId}`
      );

      return response.data;
    },
    onSuccess: (response) => {
      setMessage(response.message || "Session revoked successfully.");
      queryClient.invalidateQueries({ queryKey: ["active-sessions"] });
    },
    onError: (error) => {
      setMessage(getErrorMessage(error));
    },
  });

  // Revoke all sessions except the current one.
  const revokeOtherSessionsMutation = useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.delete<ApiResponse>("/sessions");
      return response.data;
    },
    onSuccess: (response) => {
      setMessage(
        response.message || "Other sessions have been logged out."
      );
      queryClient.invalidateQueries({ queryKey: ["active-sessions"] });
    },
    onError: (error) => {
      setMessage(getErrorMessage(error));
    },
  });

  const activeSessions = sessions.filter(
    (session) => new Date(session.expiresAt).getTime() > Date.now()
  );

  const currentSession = activeSessions.find(
    (session) => session.isCurrent
  );

  const otherSessions = activeSessions.filter(
    (session) => !session.isCurrent
  );

  const handleRevokeSession = (session: UserSession) => {
    if (session.isCurrent) {
      setMessage(
        "Use Logout to end your current session. This action is for other devices."
      );
      return;
    }

    const confirmed = window.confirm(
      `Log out this session (${session.deviceName})?`
    );

    if (confirmed) {
      setMessage("");
      revokeSessionMutation.mutate(session._id);
    }
  };

  const handleRevokeOtherSessions = () => {
    if (otherSessions.length === 0) {
      setMessage("There are no other active sessions.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to log out all other devices?"
    );

    if (confirmed) {
      setMessage("");
      revokeOtherSessionsMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-orange-500" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30">
        {getErrorMessage(error)}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-5xl space-y-7 pb-10"
    >
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Active Sessions
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage devices currently signed in to your account.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Session summary */}
      <motion.div
        variants={itemVariants}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500">Active sessions</p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {activeSessions.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500">Other devices</p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {otherSessions.length}
          </p>
        </div>
      </motion.div>

      {/* Feedback */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-300"
        >
          {message}
        </motion.div>
      )}

      {/* Current session */}
      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Current Device
          </h2>
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
            Current session
          </span>
        </div>

        {currentSession ? (
          <SessionCard
            session={currentSession}
            onRevoke={handleRevokeSession}
            isRevoking={revokeSessionMutation.isPending}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-sm text-gray-500 dark:border-gray-700">
            The backend did not identify the current session.
          </div>
        )}
      </motion.section>

      {/* Other sessions */}
      <motion.section variants={itemVariants} className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Other Devices
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Devices where your account is also signed in.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRevokeOtherSessions}
            disabled={
              otherSessions.length === 0 ||
              revokeOtherSessionsMutation.isPending
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
          >
            {revokeOtherSessionsMutation.isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} />
            )}
            Log out other devices
          </button>
        </div>

        {otherSessions.length > 0 ? (
          <div className="space-y-4">
            {otherSessions.map((session) => (
              <SessionCard
                key={session._id}
                session={session}
                onRevoke={handleRevokeSession}
                isRevoking={revokeSessionMutation.isPending}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-700">
            <ShieldCheck className="mx-auto h-9 w-9 text-green-500" />
            <p className="mt-3 font-medium text-gray-800 dark:text-gray-200">
              No other active sessions
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Your account is not currently signed in on another device.
            </p>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}

function SessionCard({
  session,
  onRevoke,
  isRevoking,
}: {
  session: UserSession;
  onRevoke: (session: UserSession) => void;
  isRevoking: boolean;
}) {
  const DeviceIcon = getDeviceIcon(session.deviceName);

  return (
    <motion.div
      variants={itemVariants}
      layout
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-500/10">
            <DeviceIcon size={23} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {session.deviceName || "Unknown device"}
              </h3>

              {session.isCurrent && (
                <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                  Current
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {session.browser || "Unknown browser"} ·{" "}
              {session.operatingSystem || "Unknown operating system"}
            </p>

            <div className="mt-4 space-y-2 text-xs text-gray-500 dark:text-gray-400">
              <p className="flex items-center gap-2">
                <MapPin size={14} />
                {session.location || session.ipAddress || "Location unavailable"}
              </p>

              <p className="flex items-center gap-2">
                <Clock size={14} />
                Login: {formatDate(session.loginAt)}
              </p>

              <p className="flex items-center gap-2">
                <Clock size={14} />
                Last active: {formatDate(session.lastActiveAt)}
              </p>
            </div>
          </div>
        </div>

        {!session.isCurrent && (
          <button
            type="button"
            onClick={() => onRevoke(session)}
            disabled={isRevoking}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/30"
          >
            {isRevoking ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <LogOut size={15} />
            )}
            Revoke
          </button>
        )}
      </div>
    </motion.div>
  );
}
