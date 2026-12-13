"use client";

import { useCart } from "@/lib/cart";
import { ui } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "../layout/ThemeToggle";
import { BagIcon, MenuIcon, SearchIcon } from "../ui/icons";

/** Round icon button — matches the circular search control in the design. */
export const roundBtn =
  "relative inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-2 text-fg transition-colors duration-300 hover:bg-fg hover:text-bg active:scale-95";

/** Dark / light switch styled like the other round buttons. */
export function ThemeButton({ className }: { className?: string }) {
  return <ThemeToggle className={cn(roundBtn, className)} />;
}

export function SearchButton({ className }: { className?: string }) {
  return (
    <button type="button" aria-label="Search (press / or ⌘K)" onClick={() => ui.open("search")} className={cn(roundBtn, className)}>
      <SearchIcon size={20} />
    </button>
  );
}

export function BagButton({ className }: { className?: string }) {
  const { count } = useCart();
  return (
    <button
      type="button"
      onClick={() => ui.open("cart")}
      aria-label={`Open bag${count ? `, ${count} item${count > 1 ? "s" : ""}` : ", empty"}`}
      className={cn(roundBtn, className)}
    >
      <BagIcon size={20} />
      {count > 0 && (
        <span
          key={count}
          aria-hidden="true"
          className="pop absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-crimson px-1 text-[11px] font-bold leading-[18px] text-white tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}

export function MenuButton({ className }: { className?: string }) {
  return (
    <button type="button" aria-label="Open menu" onClick={() => ui.open("menu")} className={cn(roundBtn, className)}>
      <MenuIcon size={22} />
    </button>
  );
}
