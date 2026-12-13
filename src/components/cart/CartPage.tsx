"use client";

import { useMemo } from "react";
import { bestsellers } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useHydrated } from "@/lib/hydrated";
import { pluralize } from "@/lib/utils";
import { ProductCard } from "../product/ProductCard";
import { Button } from "../ui/Button";
import { BagIcon, LockIcon } from "../ui/icons";
import { CartLineItem } from "./CartLineItem";
import { FreeShippingBar } from "./FreeShippingBar";
import { PromoCode, Totals } from "./OrderSummaryParts";

export function CartPage() {
  const hydrated = useHydrated();
  const { lines, count, subtotal } = useCart();
  const picks = useMemo(() => bestsellers(4), []);

  return (
    <div className="container-x py-12 sm:py-16">
      <h1 className="display text-[clamp(3rem,9vw,7rem)]">
        Your bag{hydrated && count > 0 ? <span className="text-muted"> ({count})</span> : null}
      </h1>

      {!hydrated ? (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]" aria-busy="true">
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div key={i} className="skeleton h-40" />
            ))}
          </div>
          <div className="skeleton h-80" />
        </div>
      ) : lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-5 border border-line px-6 py-16 sm:items-center sm:text-center">
          <span className="flex size-16 items-center justify-center border border-line-strong">
            <BagIcon size={30} />
          </span>
          <p className="display text-5xl sm:text-6xl">Nothing in your bag</p>
          <p className="max-w-md text-muted">Items you add will show up here. Find something worth wearing.</p>
          <Button href="/shop" size="lg">
            Start shopping
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
          <section aria-label={`${pluralize(count, "item")} in your bag`}>
            <ul className="divide-y divide-line border-y border-line">
              {lines.map((line) => (
                <CartLineItem key={line.key} line={line} />
              ))}
            </ul>
          </section>

          <aside aria-label="Order summary" className="h-fit border border-line bg-surface lg:sticky lg:top-24">
            <h2 className="border-b border-line px-6 py-4 text-[13px] font-semibold uppercase tracking-[0.12em]">Order summary</h2>
            <FreeShippingBar subtotal={subtotal} />
            <div className="space-y-6 p-6">
              <PromoCode />
              <Totals subtotal={subtotal} shippingPending />
              <Button href="/checkout" size="lg" full>
                <LockIcon size={18} /> Checkout
              </Button>
              <Button href="/shop" variant="ghost" full>
                Continue shopping
              </Button>
            </div>
          </aside>
        </div>
      )}

      {hydrated && lines.length === 0 && (
        <section aria-labelledby="pop-title" className="mt-20">
          <h2 id="pop-title" className="display mb-8 text-4xl sm:text-5xl">
            Popular right now
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {picks.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} sizes="(min-width: 1024px) 24vw, 48vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
