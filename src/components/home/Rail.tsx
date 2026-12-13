"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "../ui/Button";
import { CaretLeftIcon, CaretRightIcon } from "../ui/icons";

/** Horizontal scroll-snap rail with prev/next buttons. Swipes natively on touch. */
export function Rail({ items, label, itemClassName }: { items: ReactNode[]; label: string; itemClassName?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setEdge((cur) => (cur.start === start && cur.end === end ? cur : { start, end }));
  };

  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div>
      <ul
        ref={ref}
        onScroll={update}
        tabIndex={0}
        aria-label={label}
        className="no-scrollbar -mx-[clamp(16px,4vw,48px)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[clamp(16px,4vw,48px)] px-[clamp(16px,4vw,48px)] pb-2"
      >
        {items.map((item, i) => (
          <li key={i} className={cn("w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[31%] lg:w-[23.5%]", itemClassName)}>
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-6 hidden items-center gap-2 sm:flex">
        <IconButton label="Scroll left" onClick={() => scroll(-1)} disabled={edge.start} className="border border-line-strong disabled:opacity-30">
          <CaretLeftIcon size={20} />
        </IconButton>
        <IconButton label="Scroll right" onClick={() => scroll(1)} disabled={edge.end} className="border border-line-strong disabled:opacity-30">
          <CaretRightIcon size={20} />
        </IconButton>
      </div>
    </div>
  );
}
