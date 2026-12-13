import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Bracketed micro-label: `[ SERIES 01 ]` — used for eyebrows, nav and captions. */
export function Bracket({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("label inline-flex gap-[0.6ch] whitespace-nowrap", className)}>
      <span aria-hidden="true">[</span>
      <span>{children}</span>
      <span aria-hidden="true">]</span>
    </span>
  );
}

/** Decorative barcode (deterministic widths so server and client match). */
export function Barcode({ className, seed = 11 }: { className?: string; seed?: number }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  let s = seed;
  while (x < 118) {
    s = (s * 9301 + 49297) % 233280;
    const w = 1 + Math.floor((s / 233280) * 3.4);
    bars.push({ x, w });
    x += w + 1 + (s % 3 === 0 ? 1 : 0);
  }
  return (
    <svg viewBox="0 0 120 22" className={cn("h-5 w-28", className)} fill="currentColor" aria-hidden="true" focusable="false">
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y="0" width={b.w} height="22" />
      ))}
    </svg>
  );
}
