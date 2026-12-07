
"use client";

import { motion } from "framer-motion";
import { UserRound, MapPin, Mail, Briefcase } from "lucide-react";

import useUser from "../hooks/useUser";
import ProfileForm from "./ProfileForm";
import AvatarUpload from "./AvatarUpload";
import AccountSettings from "./AccountSettings";

interface UserProfileProps {
  userId: string;
}

export default function UserProfile({ userId }: UserProfileProps) {
  const { data, isLoading, isError } = useUser(userId);

  if (isLoading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (isError || !data?.user) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        Unable to load user profile. Please try again.
      </div>
    );
  }

  const user = data.user;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl border border-white/70 bg-gradient-to-br from-[#E8F7BE] via-[#CEFBD4] to-[#BDF7E5] p-6 shadow-sm sm:p-8 dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-emerald-950"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white text-slate-700 shadow-sm dark:bg-slate-700 dark:text-emerald-300">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={`${user.name}'s profile`}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-10 w-10" />
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
              {user.name}
            </h2>

            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </p>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {user.email}
              </span>

              {user.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.location}
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <ProfileForm user={user} />

          <AccountSettings />
        </div>

        <div className="space-y-6">
          <AvatarUpload
            currentAvatar={user.avatar}
            userName={user.name}
          />

          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900"
          >
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Skills
              </h3>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {user.skills?.length ? (
                user.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-[#DDF7EE] px-3 py-1.5 text-xs font-medium text-slate-800 dark:bg-emerald-950 dark:text-emerald-300"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No skills added yet.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
