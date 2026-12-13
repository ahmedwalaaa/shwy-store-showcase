"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false during SSR and the first client render, true afterwards. Prevents "empty" flashes for localStorage-backed UI. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
