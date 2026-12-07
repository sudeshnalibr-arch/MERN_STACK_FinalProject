
"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  LockKeyhole,
  UserCheck,
  Settings,
} from "lucide-react";

export default function AccountSettings() {
  const settings = [
    {
      icon: ShieldCheck,
      title: "Account Security",
      description: "Keep your account credentials private and secure.",
    },
    {
      icon: LockKeyhole,
      title: "Password Protection",
      description: "Use a strong password and reset it if you suspect unauthorized access.",
    },
    {
      icon: UserCheck,
      title: "Account Verification",
      description: "Your account access is controlled by your assigned role.",
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6 dark:bg-slate-900"
    >
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-[#E8F7BE] p-2.5 dark:bg-slate-800">
          <Settings className="h-5 w-5 text-slate-800 dark:text-emerald-400" />
        </div>

        <div>
          <h3 className="font-semibold text-slate-950 dark:text-white">
            Account Settings
          </h3>
          <p className="text-xs text-muted-foreground">
            Manage your account security.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {settings.map((setting, index) => {
          const Icon = setting.icon;

          return (
            <motion.div
              key={setting.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex gap-3 rounded-xl border border-border p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF7EE] dark:bg-emerald-950">
                <Icon className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {setting.title}
                </h4>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {setting.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
