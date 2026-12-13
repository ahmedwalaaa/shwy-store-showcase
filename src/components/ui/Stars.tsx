"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { StarIcon } from "./icons";

/** Read-only star rating with fractional fill. */
export function Stars({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  const row = (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <StarIcon key={i} size={size} weight="fill" className="shrink-0" />
      ))}
    </>
  );
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className={cn("relative inline-flex", className)}>
      <span className="flex text-line-strong">{row}</span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-fg" style={{ width: `${pct}%` }}>
        {row}
      </span>
    </span>
  );
}

/** Interactive 1–5 selector (radio group semantics). */
export function StarInput({
  value,
  onChange,
  label = "Rating",
  error,
}: {
  value: number;
  onChange: (n: number) => void;
  label?: string;
  error?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const names = ["Poor", "Fair", "Good", "Very good", "Excellent"];

  return (
    <div>
      <div
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHover(0)}
        className={cn("inline-flex", error && "text-danger")}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""} — ${names[n - 1]}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="flex size-11 items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <StarIcon size={26} weight={n <= shown ? "fill" : "regular"} className={n <= shown ? "text-fg" : "text-muted"} />
          </button>
        ))}
      </div>
      <p className="label mt-1 h-4 text-muted" aria-live="polite">
        {shown ? names[shown - 1] : ""}
      </p>
    </div>
  );
}
