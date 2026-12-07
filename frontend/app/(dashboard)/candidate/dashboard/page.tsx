"use client";

import { motion } from "framer-motion";

import DashboardOverview from "@/features/dashboard/components/DashboardOverview";

export default function CandidateDashboardPage() {
  return (
    <motion.main
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-6 p-6"
    >
      <DashboardOverview role="candidate" />
    </motion.main>
  );
}