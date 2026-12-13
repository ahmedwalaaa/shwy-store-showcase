"use client";

import { AnimatePresence, m } from "framer-motion";
import { useMemo } from "react";
import { bestsellers, getProductById } from "@/lib/catalog";
import { useHydrated } from "@/lib/hydrated";
import { toast, useWishlist, wishlistStore } from "@/lib/stores";
import { pluralize } from "@/lib/utils";
import { ProductCard } from "../product/ProductCard";
import { Button } from "../ui/Button";
import { HeartIcon } from "../ui/icons";
import { EASE } from "../ui/Overlay";
import type { Product } from "@/data/types";

export function WishlistPage() {
  const hydrated = useHydrated();
  const ids = useWishlist();
  const products = useMemo(() => ids.map(getProductById).filter((p): p is Product => !!p), [ids]);
  const picks = useMemo(() => bestsellers(4), []);

  const clear = () => {
    const prev = wishlistStore.get();
    wishlistStore.set([]);
    toast("Wishlist cleared", "info", 5000, { label: "Undo", onClick: () => wishlistStore.set(prev) });
  };

  return (
    <div className="container-x py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(3rem,9vw,7rem)]">
          Wishlist{hydrated && products.length > 0 ? <span className="text-muted"> ({products.length})</span> : null}
        </h1>
        {hydrated && products.length > 0 && (
          <Button variant="secondary" onClick={clear}>
            Clear all
          </Button>
        )}
      </div>
      <p className="mt-4 max-w-xl text-muted">Pieces you&apos;ve saved. They&apos;re stored on this device, so they&apos;ll be here when you come back.</p>

      {!hydrated ? (
        <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <li key={i}>
              <div className="skeleton aspect-[4/5]" />
            </li>
          ))}
        </ul>
      ) : products.length === 0 ? (
        <>
          <div className="mt-10 flex flex-col items-start gap-5 border border-line px-6 py-16 sm:items-center sm:text-center">
            <span className="flex size-16 items-center justify-center border border-line-strong">
              <HeartIcon size={30} />
            </span>
            <p className="display text-5xl sm:text-6xl">Nothing saved yet</p>
            <p className="max-w-md text-muted">Tap the heart on any product to save it here for later.</p>
            <Button href="/shop" size="lg">
              Browse the shop
            </Button>
          </div>
          <section aria-labelledby="wl-pop" className="mt-20">
            <h2 id="wl-pop" className="display mb-8 text-4xl sm:text-5xl">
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
        </>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4" aria-label={pluralize(products.length, "saved item")}>
          <AnimatePresence mode="popLayout" initial={false}>
            {products.map((p) => (
              <m.li
                key={p.id}
                layout="position"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <ProductCard product={p} sizes="(min-width: 1024px) 24vw, 48vw" />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
