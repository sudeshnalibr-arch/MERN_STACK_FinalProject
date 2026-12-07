
"use client";

import type { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import QueryProvider from "@/components/providers/QueryProvider";
import ReduxProvider from "@/components/providers/ReduxProvider";
import AuthInitializer from "@/components/providers/AuthInitializer";

type AppProvidersProps = {
  children: ReactNode;
};

export default function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <ReduxProvider>
          <AuthInitializer />
          {children}
        </ReduxProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
