"use client";

import { useSyncExternalStore } from "react";
import { nextDropTime } from "@/lib/drop";

const subscribe = (cb: () => void) => {
  const t = window.setInterval(cb, 1000);
  return () => window.clearInterval(t);
};
const snapshot = () => Math.floor(Date.now() / 1000);
const serverSnapshot = () => 0;

const pad = (n: number) => String(n).padStart(2, "0");

/** Live countdown. Renders "--" until mounted so server and client markup match. */
export function Countdown({ first, everyDays }: { first: string; everyDays: number }) {
  const now = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const ready = now > 0;
  const diff = ready ? Math.floor(nextDropTime(first, everyDays, now * 1000) / 1000) - now : 0;
  const parts = [
    { label: "Days", value: Math.floor(diff / 86400) },
    { label: "Hours", value: Math.floor((diff % 86400) / 3600) },
    { label: "Mins", value: Math.floor((diff % 3600) / 60) },
    { label: "Secs", value: diff % 60 },
  ];
  const text = parts.map((p) => `${p.value} ${p.label.toLowerCase()}`).join(", ");

  return (
    <div role="timer" aria-label={ready ? `Time until drop: ${text}` : "Time until drop"} className="flex gap-2 sm:gap-3">
      {parts.map((p) => (
        <div key={p.label} className="flex min-w-[64px] flex-col items-center border border-line-strong px-3 py-3 sm:min-w-[88px] sm:py-4">
          <span aria-hidden="true" className="display text-4xl tabular-nums sm:text-6xl">
            {ready ? pad(p.value) : "--"}
          </span>
          <span aria-hidden="true" className="label mt-1.5 text-muted">
            {p.label}
          </span>
        </div>
      ))}
    </div>
  );
}
