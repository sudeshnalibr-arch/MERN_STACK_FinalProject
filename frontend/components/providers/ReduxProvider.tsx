
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/store/store";

type ReduxProviderProps = {
  children: ReactNode;
};

export default function ReduxProvider({
  children,
}: ReduxProviderProps) {
  const [store, setStore] = useState<ReturnType<typeof makeStore> | null>(
    null
  );

  useEffect(() => {
    setStore(makeStore());
  }, []);

  if (!store) {
    return null;
  }

  return <Provider store={store}>{children}</Provider>;
}
