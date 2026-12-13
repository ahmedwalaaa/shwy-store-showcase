"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { toast, useWishlist, wishlistActions } from "@/lib/stores";
import { HeartIcon } from "../ui/icons";

export function WishlistButton({
  productId,
  name,
  className,
  variant = "overlay",
}: {
  productId: string;
  name: string;
  className?: string;
  variant?: "overlay" | "bordered";
}) {
  const ids = useWishlist();
  const active = ids.includes(productId);
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  // Replay the "pop" micro-interaction whenever the heart is switched on.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el || !active) return;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }, [active]);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        wishlistActions.toggle(productId);
        toast(active ? "Removed from wishlist" : "Saved to wishlist", "info", 2200);
      }}
      className={cn(
        "flex size-11 items-center justify-center transition-colors duration-200 active:scale-95",
        variant === "overlay" ? "bg-bg/80 text-fg hover:bg-bg" : "border border-line-strong hover:border-fg",
        className,
      )}
    >
      <span ref={ref} className="inline-flex">
        <HeartIcon size={20} weight={active ? "fill" : "regular"} className={active ? "text-fg" : undefined} />
      </span>
    </button>
  );
}
