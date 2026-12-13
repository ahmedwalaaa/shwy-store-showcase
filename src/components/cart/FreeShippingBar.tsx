"use client";

import { brand } from "@/config/brand";
import { freeShippingProgress } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { TruckIcon } from "../ui/icons";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const { remaining, pct, reached } = freeShippingProgress(subtotal);
  return (
    <div className="border-b border-line px-5 py-4">
      <p className="mb-2.5 flex items-center gap-2 text-[14px]" aria-live="polite">
        <TruckIcon size={18} className="shrink-0" />
        {subtotal === 0 ? (
          <span>Free shipping on orders over {formatPrice(brand.shipping.freeThreshold)}</span>
        ) : reached ? (
          <span className="font-semibold">You&apos;ve unlocked free shipping.</span>
        ) : (
          <span>
            You&apos;re <strong className="font-semibold tabular-nums">{formatPrice(remaining)}</strong> away from free shipping
          </span>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free shipping"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        className="h-1 w-full overflow-hidden bg-surface-2"
      >
        <div
          className="h-full origin-left bg-accent transition-transform duration-700 ease-out-expo"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
    </div>
  );
}
