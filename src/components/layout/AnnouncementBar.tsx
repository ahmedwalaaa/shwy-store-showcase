"use client";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { PauseIcon, PlayIcon } from "../ui/icons";
import { EASE } from "../ui/Overlay";

/** Rotating promo strip. Pauses on hover/focus, via the button, and under reduced motion. */
export function AnnouncementBar() {
  const messages = brand.announcements;
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const stopped = hold || paused || !!reduce || messages.length < 2;

  useEffect(() => {
    if (stopped) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % messages.length), 4800);
    return () => window.clearInterval(t);
  }, [stopped, messages.length]);

  return (
    <div
      role="region"
      aria-label="Announcements"
      className="border-b border-line bg-deep text-fg"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div className="container-x relative flex h-10 items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="label px-9 text-center font-medium max-sm:tracking-[0.05em]"
          >
            {messages[i]}
          </m.p>
        </AnimatePresence>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume rotating announcements" : "Pause rotating announcements"}
            className="absolute right-0 flex size-10 items-center justify-center opacity-70 transition-opacity hover:opacity-100 max-sm:right-[-10px]"
          >
            {paused ? <PlayIcon size={14} weight="fill" /> : <PauseIcon size={14} weight="fill" />}
          </button>
        )}
      </div>
    </div>
  );
}
