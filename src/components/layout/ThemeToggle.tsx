"use client";

import { setTheme, useTheme } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { MoonIcon, SunIcon } from "../ui/icons";

const DEFAULT = "relative inline-flex size-11 shrink-0 items-center justify-center text-fg transition-colors duration-200 hover:bg-surface-2 active:scale-95";

/** Pass `className` to fully restyle the button (it replaces the default look). */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" aria-label={`Switch to ${next} theme`} onClick={() => setTheme(next)} className={cn(className ?? DEFAULT)}>
      {theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
    </button>
  );
}
