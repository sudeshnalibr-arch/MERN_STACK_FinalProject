import type { ReactNode } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface DashboardRootLayoutProps {
  children: ReactNode;
}
export const instant = false;

export default function DashboardRootLayout({
  children,
}: DashboardRootLayoutProps) {
  return <DashboardLayout>{children}</DashboardLayout>;
}