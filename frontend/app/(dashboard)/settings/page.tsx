"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/axios";

interface CurrentUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  password: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface NotificationPreferences {
  email: boolean;
  interview: boolean;
  application: boolean;
  platform: boolean;
}

const defaultPreferences: NotificationPreferences = {
  email: true,
  interview: true,
  application: true,
  platform: false,
};

const pageVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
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

export default function SettingsPage() {
  const queryClient = useQueryClient();

  const [profile, setProfile] = useState({ name: "", email: "" });
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(defaultPreferences);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch the logged-in user's details.
  const {
    data: currentUser,
    isLoading: isUserLoading,
    error: userError,
  } = useQuery({
    queryKey: ["settings-current-user"],
    queryFn: async () => {
      const response =
        await axiosInstance.get<ApiResponse<CurrentUser>>("/auth/me");
      return response.data.data;
    },
  });

  // Populate the profile form when the user data is received.
  useEffect(() => {
    if (currentUser) {
      setProfile({
        name: currentUser.name || "",
        email: currentUser.email || "",
      });
    }
  }, [currentUser]);

  // Update profile.
  const profileMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser?._id) {
        throw new Error("User information is not available.");
      }

      const response = await axiosInstance.patch<ApiResponse<CurrentUser>>(
        `/users/${currentUser._id}`,
        {
          name: profile.name.trim(),
          email: profile.email.trim(),
        },
      );

      return response.data;
    },
    onSuccess: (response) => {
      setProfileMessage(response.message || "Profile updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["settings-current-user"] });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
    },
    onError: (error) => {
      setProfileMessage(getErrorMessage(error));
    },
  });

  // Update password.
  const passwordMutation = useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.patch<ApiResponse<null>>(
        "/auth/update-password",
        {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        },
      );

      return response.data;
    },
    onSuccess: (response) => {
      setPasswordMessage(response.message || "Password updated successfully.");
      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    },
    onError: (error) => {
      setPasswordMessage(getErrorMessage(error));
    },
  });

  // Fetch notification preferences.
  const {
    data: fetchedPreferences,
    isLoading: isPreferencesLoading,
    error: preferencesError,
  } = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: async () => {
      const response = await axiosInstance.get<
        ApiResponse<NotificationPreferences>
      >("/notifications/preferences");

      return response.data.data;
    },
  });

  useEffect(() => {
    if (fetchedPreferences) {
      setPreferences({
        ...defaultPreferences,
        ...fetchedPreferences,
      });
    }
  }, [fetchedPreferences]);

  // Save notification preferences.
  const notificationMutation = useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.patch<
        ApiResponse<NotificationPreferences>
      >("/notifications/preferences", preferences);

      return response.data;
    },
    onSuccess: (response) => {
      setNotificationMessage(
        response.message || "Notification preferences saved.",
      );
      queryClient.invalidateQueries({
        queryKey: ["notification-preferences"],
      });
    },
    onError: (error) => {
      setNotificationMessage(getErrorMessage(error));
    },
  });

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileMessage("");

    if (!profile.name.trim() || !profile.email.trim()) {
      setProfileMessage("Name and email are required.");
      return;
    }

    profileMutation.mutate();
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage("");

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      setPasswordMessage("Please fill in all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      setPasswordMessage("New password must contain at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setPasswordMessage("New password and confirm password do not match.");
      return;
    }

    passwordMutation.mutate();
  };

  const handleNotificationSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotificationMessage("");
    notificationMutation.mutate();
  };

  const togglePreference = (key: keyof NotificationPreferences) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  if (isUserLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-orange-500" />
      </div>
    );
  }

  if (userError || !currentUser) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30">
        {userError
          ? getErrorMessage(userError)
          : "Unable to load user details."}
      </div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-5xl space-y-7 pb-10"
    >
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your profile, security and notification preferences.
        </p>
      </div>

      {/* Profile Settings */}
      <motion.section
        variants={cardVariants}
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-orange-100 p-3 text-orange-600 dark:bg-orange-500/10">
            <User size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Profile Settings
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Update your personal information.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Full name
              </label>
              <input
                value={profile.name}
                onChange={(event) =>
                  setProfile({ ...profile, name: event.target.value })
                }
                className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-orange-500 dark:border-gray-700"
                placeholder="Enter your name"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(event) =>
                  setProfile({ ...profile, email: event.target.value })
                }
                className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 text-sm outline-none transition focus:border-orange-500 dark:border-gray-700"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <p className="text-xs text-gray-500">
            Account role: <span className="capitalize">{currentUser.role}</span>
          </p>

          {profileMessage && (
            <p className="text-sm text-orange-600">{profileMessage}</p>
          )}

          <button
            type="submit"
            disabled={profileMutation.isPending}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 disabled:opacity-50"
          >
            {profileMutation.isPending ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save Profile
          </button>
        </form>
      </motion.section>

      {/* Security */}
      <motion.section
        variants={cardVariants}
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-500/10">
            <ShieldCheck size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Security
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Keep your account secure by updating your password.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Current Password */}
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium">
                Current Password
              </label>

              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password.currentPassword}
                  onChange={(event) =>
                    setPassword({
                      ...password,
                      currentPassword: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 pr-12 text-sm outline-none focus:border-primary dark:border-gray-700"
                  placeholder="Enter current password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                >
                  {showCurrentPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                New Password
              </label>

              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password.newPassword}
                  onChange={(event) =>
                    setPassword({
                      ...password,
                      newPassword: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 pr-12 text-sm outline-none focus:border-primary dark:border-gray-700"
                  placeholder="Enter new password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showNewPassword ? "Hide new password" : "Show new password"
                  }
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Confirm New Password
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password.confirmPassword}
                  onChange={(event) =>
                    setPassword({
                      ...password,
                      confirmPassword: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-3 pr-12 text-sm outline-none focus:border-primary dark:border-gray-700"
                  placeholder="Confirm new password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {passwordMessage && (
            <p className="text-sm text-muted-foreground">{passwordMessage}</p>
          )}

          <motion.button
            type="submit"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            disabled={passwordMutation.isPending}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {passwordMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}

            {passwordMutation.isPending ? "Updating..." : "Update Password"}
          </motion.button>
        </form>

        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-800/60 dark:text-gray-300">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck size={17} className="text-green-600" />
            Account security
          </div>
          <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
            Never share your password or verification codes with anyone.
            Multi-factor authentication can be added when its backend support is
            implemented.
          </p>
        </div>
      </motion.section>

      {/* Notification Preferences */}
      <motion.section
        variants={cardVariants}
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-600 dark:bg-purple-500/10">
            <Bell size={21} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Notification Preferences
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Choose which notifications you want to receive.
            </p>
          </div>
        </div>

        {isPreferencesLoading ? (
          <div className="flex items-center gap-2 py-4 text-sm text-gray-500">
            <Loader2 size={17} className="animate-spin" />
            Loading notification preferences...
          </div>
        ) : preferencesError ? (
          <p className="text-sm text-red-500">
            {getErrorMessage(preferencesError)}
          </p>
        ) : (
          <form onSubmit={handleNotificationSubmit} className="space-y-5">
            {(
              [
                [
                  "email",
                  "Email notifications",
                  "Receive notifications by email.",
                ],
                [
                  "interview",
                  "Interview notifications",
                  "Updates about scheduled and changed interviews.",
                ],
                [
                  "application",
                  "Application notifications",
                  "Updates about application status.",
                ],
                [
                  "platform",
                  "Platform notifications",
                  "Receive platform announcements and updates.",
                ],
              ] as const
            ).map(([key, title, description]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {title}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{description}</p>
                </div>

                <input
                  type="checkbox"
                  checked={preferences[key]}
                  onChange={() => togglePreference(key)}
                  className="h-5 w-5 bg-primary"
                />
              </label>
            ))}

            {notificationMessage && (
              <p className="text-sm text-orange-600">{notificationMessage}</p>
            )}

            <button
              type="submit"
              disabled={notificationMutation.isPending}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 disabled:opacity-50"
            >
              {notificationMutation.isPending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <CheckCircle2 size={17} />
              )}
              Save Preferences
            </button>
          </form>
        )}
      </motion.section>
    </motion.div>
  );
}
