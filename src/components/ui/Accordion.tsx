"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AccordionEntry {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

/**
 * Accessible disclosure list. Height animates with a CSS grid-rows transition
 * (compositor-friendly, no JS measuring). Collapsed content is `inert`.
 */
export function Accordion({
  items,
  defaultOpen = [],
  multiple = true,
  className,
  size = "md",
}: {
  items: AccordionEntry[];
  defaultOpen?: string[];
  multiple?: boolean;
  className?: string;
  size?: "md" | "lg";
}) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const base = useId();

  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]));

  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const btnId = `${base}-${item.id}-btn`;
        const panelId = `${base}-${item.id}-panel`;
        return (
          <div key={item.id}>
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className={cn(
                  "group flex min-h-14 w-full items-center justify-between gap-6 py-4 text-left transition-colors hover:text-muted",
                  size === "lg" ? "text-lg font-medium sm:text-xl" : "text-[15px] font-semibold uppercase tracking-[0.1em]",
                )}
              >
                <span>{item.title}</span>
                <span aria-hidden="true" className="relative block size-4 shrink-0">
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
                  <span
                    className={cn(
                      "absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-500 ease-out-expo",
                      isOpen && "scale-y-0",
                    )}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-out-expo",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <div className="pb-6 pr-2 text-[15px] leading-relaxed text-muted">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
