import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Wraps a page in the black/red palette (every page now uses it) with the shared smoky backdrop. */
export function NoirShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-palette="noir" className={cn("relative isolate min-h-dvh bg-bg text-fg", className)}>
      {children}
    </div>
  );
}
