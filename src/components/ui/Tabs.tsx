"use client";

import { m } from "framer-motion";
import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export const tabId = (base: string, id: string) => `${base}-tab-${id}`;
export const panelId = (base: string, id: string) => `${base}-panel-${id}`;

/**
 * Accessible tab list (roving tabindex + arrow keys). The caller renders panels with
 * role="tabpanel", id={panelId(base, value)} and aria-labelledby={tabId(base, value)}.
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  base,
  className,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  base: string;
  className?: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (e: KeyboardEvent) => {
    const idx = tabs.findIndex((t) => t.id === value);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={cn("no-scrollbar flex gap-1 overflow-x-auto border-b border-line", className)}>
      {tabs.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            role="tab"
            id={tabId(base, t.id)}
            aria-selected={selected}
            aria-controls={panelId(base, t.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative min-h-12 shrink-0 px-4 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors sm:px-6",
              selected ? "text-fg" : "text-muted hover:text-fg",
            )}
          >
            {t.label}
            {selected && <m.span layoutId={`${base}-underline`} className="absolute inset-x-0 -bottom-px h-0.5 bg-fg" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
          </button>
        );
      })}
    </div>
  );
}
