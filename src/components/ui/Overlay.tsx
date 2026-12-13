"use client";

import { AnimatePresence, m, type TargetAndTransition } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const EASE = [0.16, 1, 0.3, 1] as const;

type Side = "right" | "left" | "top" | "center";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let locks = 0;

/** Locks page scroll while any overlay is open (ref-counted for stacked overlays). */
function useScrollLock() {
  useEffect(() => {
    locks += 1;
    document.documentElement.style.overflow = "hidden";
    return () => {
      locks -= 1;
      if (locks === 0) document.documentElement.style.overflow = "";
    };
  }, []);
}

const panelMotion: Record<Side, { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition }> = {
  right: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } },
  left: { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } },
  top: { initial: { y: "-100%" }, animate: { y: 0 }, exit: { y: "-100%" } },
  center: { initial: { opacity: 0, scale: 0.97, y: 12 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.98, y: 8 } },
};

const panelClass: Record<Side, string> = {
  right: "ml-auto h-full border-l",
  left: "mr-auto h-full border-r",
  top: "border-b",
  center: "m-auto max-h-[90dvh] border",
};

const defaultWidth: Record<Side, string> = {
  right: "w-full max-w-[460px]",
  left: "w-full max-w-[420px]",
  top: "w-full",
  center: "w-[min(92vw,720px)]",
};

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  side?: Side;
  /** Accessible name for the dialog. */
  label: string;
  children: ReactNode;
  /** Extra classes (heights, spacing). Use `width` / `bg` to override those. */
  className?: string;
  /** Replaces the default width classes for this side. */
  width?: string;
  /** Replaces the default background class. */
  bg?: string;
}

function Panel({ onClose, side, label, children, className, width, bg = "bg-elevated" }: Omit<OverlayProps, "open"> & { side: Side }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock();

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const first = node?.querySelector<HTMLElement>("[data-autofocus]") ?? node?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? node)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const motion = panelMotion[side];
  return (
    <m.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      initial={motion.initial}
      animate={motion.animate}
      exit={motion.exit}
      transition={{ duration: 0.5, ease: EASE }}
      className={cn("relative z-10 flex flex-col overflow-hidden border-line text-fg outline-none", panelClass[side], width ?? defaultWidth[side], bg, className)}
    >
      {children}
    </m.div>
  );
}

export function Overlay({ open, onClose, side = "right", label, children, className, width, bg }: OverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <div key="overlay" className="fixed inset-0 z-[100] flex">
          <m.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 bg-black/70"
          />
          <Panel onClose={onClose} side={side} label={label} className={className} width={width} bg={bg}>
            {children}
          </Panel>
        </div>
      )}
    </AnimatePresence>
  );
}
