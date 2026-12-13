"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { brand } from "@/config/brand";
import type { Product } from "@/data/types";
import { cartActions, ui } from "@/lib/stores";
import { cn, formatPrice } from "@/lib/utils";
import { ProductCutout } from "../art/ProductCutout";
import { SprayText } from "../art/SprayText";
import { Bracket } from "../ui/Decor";
import { CheckIcon, ArrowUpRightIcon, socialIcons } from "../ui/icons";

const VIEWS = ["front", "back", "detail"] as const;
const VIEW_NAMES = ["Front", "Back", "Detail"];
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** One art/photo layer for the chosen colour + view. */
function HeroArt({ product, colorIndex, view }: { product: Product; colorIndex: number; view: number }) {
  return <ProductCutout product={product} colorIndex={colorIndex} view={view} priority={view === 0} />;
}

/**
 * Home hero — modelled on the Arctic reference: big collection title, size +
 * colour selectors, octagon add-to-cart with price, view thumbnails with a
 * counter, and spray-paint lettering behind the product. All selectors work.
 * Motion is CSS keyframes, so it reveals during first paint without waiting on JS.
 */
export function Hero({ product }: { product: Product }) {
  const { hero } = brand;
  const available = product.sizes.filter((s) => !product.soldOutSizes?.includes(s));
  const [colorIndex, setColorIndex] = useState(0);
  const [size, setSize] = useState(available.includes("M") ? "M" : (available[0] ?? product.sizes[0]));
  const [view, setView] = useState(0);
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const color = product.colors[colorIndex];
  const socials = brand.socials.slice(0, 3);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = () => {
    cartActions.add({ productId: product.id, color: color.name, size, qty: 1 });
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2000);
    ui.open("cart");
  };

  const pick = "min-h-11 min-w-9 px-2.5 font-mono text-[12px] uppercase tracking-[0.1em] transition-colors";

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-line bg-deep">
      {/* backdrop: frosted glow + spray lettering */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{ background: "radial-gradient(75% 85% at 52% 40%, var(--surface-2), var(--deep) 72%)" }}
      />
      <SprayText text={brand.logo.wordmark} className="absolute -left-[4%] top-[2%] -z-10 w-[108%] text-fg lg:top-[6%]" opacity={0.3} />

      <div className="container-x grid min-h-[min(820px,calc(100svh-104px))] items-center gap-x-8 gap-y-8 pb-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(180px,0.42fr)] lg:pb-14 lg:pt-6">
        {/* ── left: title + selectors + CTA ─────────────────────────── */}
        {/* On small screens this wrapper dissolves so title / art / controls can be re-ordered. */}
        <div className="relative z-10 max-lg:contents">
        <div className="max-lg:order-1">
          <p className="fade-up flex flex-wrap gap-x-4 gap-y-1 text-muted" style={d(0)}>
            {hero.labels.map((l) => (
              <Bracket key={l}>{l}</Bracket>
            ))}
          </p>
          <h1 id="hero-title" className="display mt-6 text-[clamp(3.5rem,8.4vw,7.25rem)] leading-[0.9]">
            {hero.titleLines.map((line, i) => (
              <span key={line} className="mask-line" style={{ "--i": i } as CSSProperties}>
                <span>{line}</span>
              </span>
            ))}
          </h1>
        </div>

        <div className="max-lg:order-3">
          <dl className="fade-up mt-2 grid grid-cols-[auto_1fr] items-center gap-x-8 gap-y-1 lg:mt-8" style={d(450)}>
            <dt className="label text-muted">Size</dt>
            <dd>
              <div role="radiogroup" aria-label="Size" className="-ml-2.5 flex flex-wrap">
                {product.sizes.map((s) => {
                  const out = product.soldOutSizes?.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={size === s}
                      disabled={out}
                      aria-label={out ? `${s}, sold out` : s}
                      onClick={() => setSize(s)}
                      className={cn(pick, size === s ? "text-fg underline decoration-1 underline-offset-[7px]" : "text-muted hover:text-fg", out && "line-through opacity-50")}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </dd>
            <dt className="label text-muted">Colour</dt>
            <dd>
              <div role="radiogroup" aria-label="Colour" className="-ml-2.5 flex flex-wrap">
                {product.colors.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={colorIndex === i}
                    onClick={() => setColorIndex(i)}
                    className={cn(pick, colorIndex === i ? "text-fg underline decoration-1 underline-offset-[7px]" : "text-muted hover:text-fg")}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </dd>
          </dl>

          <button
            type="button"
            onClick={add}
            aria-label={`Add ${product.name}, size ${size}, ${color.name} to cart for ${formatPrice(product.price)}`}
            className="fade-up group mt-9 flex items-center gap-5 text-left"
            style={d(580)}
          >
            <span className="relative grid size-[92px] shrink-0 place-items-center">
              <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 text-fg transition-transform duration-700 ease-out-expo group-hover:rotate-[22.5deg] group-active:scale-95">
                <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              {added ? (
                <CheckIcon size={28} weight="bold" className="relative" />
              ) : (
                <ArrowUpRightIcon size={28} className="relative transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              )}
            </span>
            <span>
              <span className="block font-mono text-[12px] uppercase tracking-[0.12em] text-muted">{added ? "Added to cart" : "Add to cart"}</span>
              <span className="mt-0.5 block text-[1.7rem] font-semibold tabular-nums leading-none">{formatPrice(product.price)}</span>
            </span>
          </button>
        </div>
        </div>

        {/* ── centre: the product ───────────────────────────────────── */}
        <div className="fade-in relative mx-auto aspect-[4/5] w-full max-w-[440px] max-lg:order-2 lg:max-w-none" style={d(200)}>
          {hero.image ? (
            <Image src={hero.image} alt={hero.imageAlt} fill priority sizes="(min-width: 1024px) 45vw, 90vw" className="object-contain object-bottom" />
          ) : (
            <div key={`${colorIndex}-${view}`} className="fade-in absolute inset-0" style={{ animationDuration: "0.6s" }}>
              <div className="float h-full w-full drop-shadow-[0_30px_40px_rgb(8_24_38/0.45)]" style={{ "--r": "0deg", "--float-duration": "9s" } as CSSProperties}>
                <HeroArt product={product} colorIndex={colorIndex} view={view} />
              </div>
            </div>
          )}
        </div>

        {/* ── right: view thumbnails + counter + socials ────────────── */}
        <div className="fade-up relative z-10 flex flex-col gap-5 max-lg:order-4 lg:items-end lg:self-stretch lg:justify-between lg:py-4" style={d(520)}>
          <ul className="grid grid-cols-3 gap-3 lg:w-full lg:max-w-[170px] lg:grid-cols-1" aria-label="Product views">
            {VIEWS.map((v, i) => (
              <li key={v}>
                <button
                  type="button"
                  aria-pressed={view === i}
                  aria-label={`Show ${VIEW_NAMES[i].toLowerCase()} view`}
                  onClick={() => setView(i)}
                  className={cn(
                    "chamfer-sm relative block aspect-[4/5] w-full overflow-hidden outline-offset-2 transition-[opacity,transform] duration-300",
                    view === i ? "opacity-100" : "opacity-60 hover:opacity-100",
                  )}
                >
                  <span className="art-bg block h-full w-full">
                    <HeroArt product={product} colorIndex={colorIndex} view={i} />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-4 lg:w-full lg:max-w-[170px] lg:flex-col lg:items-end lg:gap-5">
            <p className="flex items-center gap-3 font-mono text-[12px] tracking-[0.12em] tabular-nums" aria-live="polite">
              <span>{String(view + 1).padStart(2, "0")}</span>
              <span aria-hidden="true" className="h-px w-14 bg-fg/60" />
              <span className="text-muted">{String(VIEWS.length).padStart(2, "0")}</span>
            </p>
            <ul className="flex gap-2 max-lg:ml-auto" aria-label="Social media">
              {socials.map((s) => {
                const Icon = socialIcons[s.id];
                return (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${brand.name} on ${s.label} (opens in a new tab)`}
                      className="flex size-10 items-center justify-center rounded-md border border-line-strong transition-colors hover:border-fg hover:bg-fg hover:text-bg"
                    >
                      <Icon size={18} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
