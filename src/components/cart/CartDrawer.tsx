"use client";

import Link from "next/link";
import { useMemo } from "react";
import { completeTheLook, bestsellers } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { ui, useUi } from "@/lib/stores";
import { formatPrice } from "@/lib/utils";
import { ProductMedia } from "../product/ProductMedia";
import { Price } from "../ui/Bits";
import { Button, IconButton } from "../ui/Button";
import { BagIcon, CloseIcon } from "../ui/icons";
import { Overlay } from "../ui/Overlay";
import { CartLineItem } from "./CartLineItem";
import { FreeShippingBar } from "./FreeShippingBar";

export function CartDrawer() {
  const { cart: open } = useUi();
  const { lines, count, subtotal } = useCart();
  const close = () => ui.close("cart");

  const picks = useMemo(
    () => (lines.length ? completeTheLook(lines.map((l) => l.product), 2) : bestsellers(3)),
    [lines],
  );

  return (
    <Overlay open={open} onClose={close} side="right" label="Shopping bag">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="display text-3xl">
          Bag <span className="text-muted tabular-nums">({count})</span>
        </h2>
        <IconButton label="Close bag" onClick={close}>
          <CloseIcon size={22} />
        </IconButton>
      </div>

      <FreeShippingBar subtotal={subtotal} />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
        {lines.length === 0 ? (
          <div className="flex flex-col items-center px-2 pb-6 pt-14 text-center">
            <span className="mb-5 flex size-16 items-center justify-center border border-line-strong">
              <BagIcon size={28} />
            </span>
            <p className="display text-4xl">Your bag is empty</p>
            <p className="mt-3 max-w-xs text-muted">Nothing here yet. Start with something from the latest drop.</p>
            <Button href="/shop" onClick={close} className="mt-7">
              Shop all
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {lines.map((line) => (
              <CartLineItem key={line.key} line={line} closeOnNavigate />
            ))}
          </ul>
        )}

        <section aria-label={lines.length ? "Complete the look" : "Popular right now"} className="border-t border-line py-6">
          <h3 className="label mb-4 text-muted">{lines.length ? "Complete the look" : "Popular right now"}</h3>
          <ul className="grid grid-cols-1 gap-3">
            {picks.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/product/${p.slug}`}
                  onClick={close}
                  className="group flex items-center gap-4 border border-line p-2 transition-colors hover:border-line-strong"
                >
                  <span className="relative block aspect-[4/5] w-16 shrink-0 overflow-hidden">
                    <ProductMedia product={p} sizes="64px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                    <Price price={p.price} compareAt={p.compareAtPrice} className="text-[14px] text-muted" />
                  </span>
                  <span className="label pr-3 transition-transform duration-300 group-hover:translate-x-1">View</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {lines.length > 0 && (
        <div className="border-t border-line bg-elevated px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          <dl className="mb-1 flex items-baseline justify-between">
            <dt className="text-[13px] font-semibold uppercase tracking-[0.12em]">Subtotal</dt>
            <dd className="text-xl font-semibold tabular-nums">{formatPrice(subtotal)}</dd>
          </dl>
          <p className="mb-4 text-[13px] text-muted">Shipping and taxes calculated at checkout.</p>
          <div className="grid gap-2.5">
            <Button href="/checkout" onClick={close} size="lg" full>
              Checkout
            </Button>
            <Button href="/cart" onClick={close} variant="secondary" full>
              View bag
            </Button>
          </div>
        </div>
      )}
    </Overlay>
  );
}
