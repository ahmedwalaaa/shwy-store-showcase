"use client";

import { useSyncExternalStore } from "react";

type Updater<T> = T | ((prev: T) => T);

export interface Store<T> {
  get: () => T;
  getServer: () => T;
  set: (next: Updater<T>) => void;
  subscribe: (cb: () => void) => () => void;
}

/**
 * Tiny external store with optional localStorage persistence.
 * - SSR + first client render always use `initial`, so hydration never mismatches.
 * - Persisted values are read lazily on the client and synced across tabs.
 */
export function createStore<T>(initial: T, opts: { key?: string } = {}): Store<T> {
  const { key } = opts;
  let state = initial;
  let ready = !key;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const read = (): T => {
    try {
      const raw = window.localStorage.getItem(key!);
      if (raw != null) return JSON.parse(raw) as T;
    } catch {
      /* storage blocked or corrupt — fall back to the initial value */
    }
    return initial;
  };

  const ensure = () => {
    if (ready || typeof window === "undefined") return;
    ready = true;
    state = read();
    window.addEventListener("storage", (e) => {
      if (e.key === key) {
        state = read();
        emit();
      }
    });
  };

  return {
    get() {
      ensure();
      return state;
    },
    getServer: () => initial,
    set(next) {
      ensure();
      state = typeof next === "function" ? (next as (p: T) => T)(state) : next;
      if (key) {
        try {
          window.localStorage.setItem(key, JSON.stringify(state));
        } catch {
          /* storage full or blocked — keep in-memory state */
        }
      }
      emit();
    },
    subscribe(cb) {
      listeners.add(cb);
      ensure();
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}
