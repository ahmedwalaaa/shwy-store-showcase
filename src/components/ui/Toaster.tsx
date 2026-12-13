"use client";

import { AnimatePresence, m } from "framer-motion";
import { dismissToast, useToasts } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { CheckCircleIcon, CloseIcon, InfoIcon, WarningIcon } from "./icons";
import { EASE } from "./Overlay";

const icons = { success: CheckCircleIcon, error: WarningIcon, info: InfoIcon };

export function Toaster() {
  const toasts = useToasts();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = icons[t.kind];
          return (
            <m.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.4, ease: EASE }}
              className={cn(
                "pointer-events-auto flex min-h-12 w-full max-w-md items-center gap-3 border px-4 py-2 text-[15px] shadow-2xl",
                t.kind === "error" ? "border-danger bg-elevated text-fg" : "border-line-strong bg-fg text-bg",
              )}
            >
              <Icon size={20} className={cn("shrink-0", t.kind === "error" && "text-danger")} />
              <span className="flex-1">{t.message}</span>
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick();
                    dismissToast(t.id);
                  }}
                  className="label min-h-10 shrink-0 px-2 font-semibold underline underline-offset-4"
                >
                  {t.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="-mr-2 flex size-10 shrink-0 items-center justify-center opacity-70 transition-opacity hover:opacity-100"
              >
                <CloseIcon size={16} />
              </button>
            </m.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
