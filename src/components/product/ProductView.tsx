"use client";

import { m } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import type { Product } from "@/data/types";
import { getCategory, isOnSale, isSoldOut } from "@/lib/catalog";
import { useProductReviews } from "@/lib/reviews";
import { cartActions, ui } from "@/lib/stores";
import { cn, formatPrice } from "@/lib/utils";
import { Badge, Price } from "../ui/Bits";
import { Accordion } from "../ui/Accordion";
import { Button, IconButton } from "../ui/Button";
import { CheckIcon, CloseIcon, LockIcon, PackageIcon, ReturnIcon, RulerIcon, TruckIcon } from "../ui/icons";
import { Overlay } from "../ui/Overlay";
import { QuantityStepper } from "../ui/Quantity";
import { Stars } from "../ui/Stars";
import { Gallery } from "./Gallery";
import { ProductMedia } from "./ProductMedia";
import { SizeChartTable } from "./SizeChartTable";
import { WishlistButton } from "./WishlistButton";

function SizeModal({ product, open, onClose, selected }: { product: Product; open: boolean; onClose: () => void; selected: string | null }) {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  return (
    <Overlay open={open} onClose={onClose} side="center" label={`${product.name} size guide`} width="w-[min(94vw,760px)]">
      <div className="flex items-center justify-between border-b border-line px-5 py-3 sm:px-7">
        <h2 className="display text-3xl">Size guide</h2>
        <IconButton label="Close size guide" onClick={onClose}>
          <CloseIcon size={22} />
        </IconButton>
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-7">
        <p className="text-muted">
          <strong className="font-semibold text-fg">{product.fit} fit.</strong> {product.fitNote}
        </p>
        {product.sizeSet !== "onesize" && (
          <div role="group" aria-label="Units" className="inline-flex border border-line-strong">
            {(["in", "cm"] as const).map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={unit === u}
                onClick={() => setUnit(u)}
                className={cn("min-h-11 px-5 text-[13px] font-semibold uppercase tracking-[0.1em]", unit === u ? "bg-fg text-bg" : "hover:bg-surface-2")}
              >
                {u === "in" ? "Inches" : "Centimetres"}
              </button>
            ))}
          </div>
        )}
        <SizeChartTable set={product.sizeSet === "onesize" ? "headwear" : product.sizeSet} unit={unit} highlight={selected ?? undefined} />
        <p className="text-[13px] text-muted">Measurements are of the garment laid flat, in {unit === "in" ? "inches" : "centimetres"}. Allow ±0.5 in for variance.</p>
        <Link href="/size-guide" onClick={onClose} className="inline-flex min-h-11 items-center text-[13px] font-semibold uppercase tracking-[0.12em] underline underline-offset-[6px]">
          Full size guide &amp; fit finder
        </Link>
      </div>
    </Overlay>
  );
}

export function ProductView({ product }: { product: Product }) {
  const [colorIndex, setColorIndex] = useState(0);
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [needSize, setNeedSize] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [added, setAdded] = useState(false);
  const [sizeModal, setSizeModal] = useState(false);
  const [stuck, setStuck] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const { count, avg } = useProductReviews(product.id);
  const color = product.colors[colorIndex];
  const soldOut = isSoldOut(product);
  const sale = isOnSale(product);
  const one = product.sizes.length === 1;
  const lowStock = size && product.lowStockSizes?.includes(size);
  const category = getCategory(product.category);

  // Show the sticky mobile bar once the main CTA scrolls out of view (above the viewport).
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const askForSize = () => {
    setNeedSize(true);
    setShaking(true);
    document.getElementById("size-group")?.scrollIntoView({ block: "center", behavior: "smooth" });
    (document.querySelector('#size-group [role="radio"]:not([disabled])') as HTMLElement | null)?.focus({ preventScroll: true });
  };

  const add = () => {
    if (soldOut) return;
    if (!size) return askForSize();
    cartActions.add({ productId: product.id, color: color.name, size, qty });
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2000);
    ui.open("cart");
  };

  return (
    <>
      <div className="container-x grid gap-8 pb-20 pt-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(380px,1fr)] lg:gap-14">
        <Gallery product={product} colorIndex={colorIndex} />

        <div className="lg:[@media(min-height:900px)]:sticky lg:[@media(min-height:900px)]:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            {soldOut && <Badge kind="soldout" />}
            {product.tags.filter((t) => t !== "bestseller" || !sale).map((t) => (
              <Badge key={t} kind={t} />
            ))}
          </div>

          <h1 className="display mt-4 text-[clamp(2.5rem,5vw,4.25rem)]">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Price price={product.price} compareAt={product.compareAtPrice} className="text-2xl font-semibold" />
            {count > 0 && (
              <a href="#reviews" className="inline-flex items-center gap-2 text-[14px] text-muted transition-colors hover:text-fg">
                <Stars value={avg} size={15} />
                <span className="underline underline-offset-4">
                  {avg.toFixed(1)} · {count} review{count > 1 ? "s" : ""}
                </span>
              </a>
            )}
          </div>

          <p className="mt-5 max-w-lg leading-relaxed text-muted">{product.blurb}</p>

          {/* Colour */}
          <div className="mt-8">
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.1em]">
              Colour: <span className="font-normal normal-case tracking-normal text-muted">{color.name}</span>
            </p>
            <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
              {product.colors.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  role="radio"
                  aria-checked={i === colorIndex}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => setColorIndex(i)}
                  className="relative flex size-12 items-center justify-center rounded-full border-2 border-transparent transition-colors duration-200 hover:border-line-strong"
                >
                  {i === colorIndex && (
                    <m.span
                      layoutId={`${product.id}-colour`}
                      aria-hidden="true"
                      className="absolute -inset-0.5 rounded-full border-2 border-crimson"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span
                    className={cn("size-8 rounded-full border border-line-strong transition-transform duration-300", i === colorIndex && "scale-90")}
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          {!one && (
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <p id="size-label" className="text-[13px] font-semibold uppercase tracking-[0.1em]">
                  Size{size ? <span className="font-normal normal-case tracking-normal text-muted">: {size}</span> : null}
                </p>
                <button
                  type="button"
                  onClick={() => setSizeModal(true)}
                  className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium underline underline-offset-4 hover:text-muted"
                >
                  <RulerIcon size={18} /> Size guide
                </button>
              </div>
              <div
                id="size-group"
                role="radiogroup"
                aria-labelledby="size-label"
                aria-describedby={needSize && !size ? "size-error" : undefined}
                onAnimationEnd={() => setShaking(false)}
                className={cn("grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6", shaking && "shake")}
              >
                {product.sizes.map((s) => {
                  const out = product.soldOutSizes?.includes(s);
                  const on = s === size;
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-disabled={out || undefined}
                      disabled={out}
                      aria-label={out ? `${s}, sold out` : s}
                      onClick={() => {
                        setSize(s);
                        setNeedSize(false);
                      }}
                      className={cn(
                        "relative min-h-12 overflow-hidden border text-[15px] font-medium tabular-nums transition-colors duration-200",
                        on ? "border-crimson text-white" : needSize && !size ? "border-danger" : "border-line-strong hover:border-fg",
                        out && "cursor-not-allowed text-muted/70 hover:border-line-strong",
                      )}
                    >
                      {on && (
                        <m.span
                          layoutId={`${product.id}-size`}
                          aria-hidden="true"
                          className="absolute inset-0 bg-crimson"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{s}</span>
                      {out && (
                        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--line-strong)_50%,transparent_calc(50%+0.5px))]" />
                      )}
                    </button>
                  );
                })}
              </div>
              <p id="size-error" role="alert" className={cn("mt-2 text-[13px] text-danger", !(needSize && !size) && "hidden")}>
                Please select a size to continue.
              </p>
              <p aria-live="polite" className={cn("mt-2 text-[13px]", lowStock ? "text-fg" : "hidden")}>
                <span className="mr-2 inline-block size-2 bg-accent align-middle" aria-hidden="true" />
                Low stock — only a few left in {size}.
              </p>
            </div>
          )}

          {/* CTA */}
          <div ref={ctaRef} className="mt-8 flex flex-wrap items-stretch gap-3">
            {!soldOut && <QuantityStepper value={qty} onChange={setQty} label="Quantity" />}
            <Button onClick={add} size="lg" disabled={soldOut} className="min-w-0 flex-1 basis-48" aria-live="polite">
              {soldOut ? (
                "Sold out"
              ) : added ? (
                <>
                  <CheckIcon size={18} weight="bold" /> Added
                </>
              ) : (
                <>Add to bag — {formatPrice(product.price * qty)}</>
              )}
            </Button>
            <WishlistButton productId={product.id} name={product.name} variant="bordered" className="size-14" />
          </div>
          {soldOut && (
            <p className="mt-3 text-[14px] text-muted">
              This piece is gone for now.{" "}
              <a href="#newsletter" className="underline underline-offset-4 hover:text-fg">
                Join the list
              </a>{" "}
              to hear about restocks.
            </p>
          )}

          <ul className="mt-7 grid gap-3 border-y border-line py-5 text-[14px]">
            <li className="flex items-center gap-3">
              <TruckIcon size={20} className="shrink-0" />
              Free shipping over {formatPrice(brand.shipping.freeThreshold)} · arrives in {brand.shipping.standard.eta}
            </li>
            <li className="flex items-center gap-3">
              <ReturnIcon size={20} className="shrink-0" />
              {brand.shipping.returnWindowDays}-day returns on unworn items
            </li>
            <li className="flex items-center gap-3">
              <LockIcon size={20} className="shrink-0" />
              Secure checkout
            </li>
          </ul>

          <Accordion
            className="mt-2 border-t-0"
            defaultOpen={["details"]}
            items={[
              {
                id: "details",
                title: "Details",
                content: (
                  <>
                    <p className="mb-4">{product.description}</p>
                    <ul className="list-disc space-y-1.5 pl-5">
                      {product.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </>
                ),
              },
              {
                id: "fit",
                title: `Fit — ${product.fit}`,
                content: <p>{product.fitNote}</p>,
              },
              {
                id: "care",
                title: "Materials & care",
                content: (
                  <>
                    <p className="mb-3">{product.materials}</p>
                    <ul className="list-disc space-y-1.5 pl-5">
                      {product.care.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </>
                ),
              },
              {
                id: "shipping",
                title: "Shipping & returns",
                content: (
                  <p>
                    Standard shipping is {formatPrice(brand.shipping.standard.price)} ({brand.shipping.standard.eta}), free over{" "}
                    {formatPrice(brand.shipping.freeThreshold)}. Return unworn items within {brand.shipping.returnWindowDays} days.{" "}
                    <Link href="/shipping-returns" className="text-fg underline underline-offset-4">
                      Full policy
                    </Link>
                  </p>
                ),
              },
            ]}
          />

          {category && (
            <p className="mt-6 flex items-center gap-2 text-[13px] text-muted">
              <PackageIcon size={16} />
              Category:{" "}
              <Link href={`/shop?category=${category.id}`} className="text-fg underline underline-offset-4">
                {category.label}
              </Link>
            </p>
          )}
        </div>
      </div>

      <SizeModal product={product} open={sizeModal} onClose={() => setSizeModal(false)} selected={size} />

      {/* Sticky add-to-bag for small screens */}
      <div
        aria-hidden={!stuck}
        inert={!stuck}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-elevated px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-500 ease-out-expo md:hidden",
          stuck ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="flex items-center gap-3">
          <div className="relative aspect-[4/5] w-11 shrink-0 overflow-hidden">
            <ProductMedia product={product} colorIndex={colorIndex} sizes="44px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold">{product.name}</p>
            <p className="text-[13px] text-muted">
              {color.name}
              {size && size !== "OS" ? ` · ${size}` : ""} · {formatPrice(product.price)}
            </p>
          </div>
          <Button onClick={add} disabled={soldOut} size="sm" className="shrink-0">
            {soldOut ? "Sold out" : size ? "Add to bag" : "Select size"}
          </Button>
        </div>
      </div>
    </>
  );
}
