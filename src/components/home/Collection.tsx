import Link from "next/link";
import { brand } from "@/config/brand";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/utils";
import { MountainArt } from "../art/MountainArt";
import { ProductCutout } from "../art/ProductCutout";
import { SprayText } from "../art/SprayText";
import { ProductCard } from "../product/ProductCard";
import { Button } from "../ui/Button";
import { Barcode, Bracket } from "../ui/Decor";
import { ArrowUpRightIcon, FilterIcon } from "../ui/icons";
import { Reveal } from "../ui/motion";
import Image from "next/image";

/** Large feature card (the brand-name tile): spray lettering + product cut-out + octagon link. */
function FeatureCard({ product }: { product: Product }) {
  const label = product.name.split(" ")[0].toUpperCase();
  // Show the blue colourway on the dark card for contrast (falls back to the first).
  const colorIndex = Math.max(0, product.colors.findIndex((c) => c.name === "Blue"));
  return (
    <div className="chamfer relative isolate col-span-2 flex min-h-[300px] overflow-hidden bg-deep sm:min-h-[340px]">
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: "radial-gradient(90% 110% at 70% 50%, var(--surface-2), var(--deep) 75%)" }} />
      <SprayText text={label} viewBox="0 0 900 420" fontSize={330} className="absolute -right-[6%] bottom-[-8%] -z-10 w-[88%] text-fg" opacity={0.34} />
      <div className="relative aspect-[4/5] w-[48%] max-w-[300px] self-end sm:w-[44%]">
        <ProductCutout product={product} colorIndex={colorIndex} sizes="(min-width: 640px) 22vw, 45vw" />
      </div>
      <div className="relative z-10 flex flex-1 flex-col justify-between py-8 pr-8 sm:pr-14">
        <h3 className="display text-[clamp(2rem,4.2vw,3.5rem)] leading-none">
          {label}
          <span className="align-super text-[0.35em]">™</span>
        </h3>
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}, ${formatPrice(product.price)}`}
          className="group flex items-center gap-4 self-end text-left"
        >
          <span className="relative grid size-14 shrink-0 place-items-center">
            <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 text-fg transition-transform duration-700 ease-out-expo group-hover:rotate-[22.5deg]">
              <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <ArrowUpRightIcon size={20} className="relative" />
          </span>
          <span>
            <span className="block font-mono text-[12px] uppercase tracking-[0.1em] text-muted">View product</span>
            <span className="block text-lg font-semibold tabular-nums">{formatPrice(product.price)}</span>
          </span>
        </Link>
      </div>
    </div>
  );
}

/** "New collection" header + bento grid (feature card + products), as in the Arctic reference. */
export function NewCollection({ products }: { products: Product[] }) {
  const [feature, ...rest] = products;
  if (!feature) return null;
  return (
    <section aria-labelledby="collection-title" className="container-x py-16 sm:py-24">
      <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 id="collection-title" className="display text-[clamp(2.75rem,7vw,5.75rem)]">
          New collection
        </h2>
        <div className="hidden gap-x-16 font-mono text-[12px] uppercase leading-relaxed tracking-[0.08em] text-muted md:grid md:grid-cols-2">
          <p>
            <Bracket>Collection 01</Bracket>
            <br />
            <Bracket>Series_01</Bracket>
            <br />
            <Bracket>Puffers</Bracket>
          </p>
          <p>
            Puffer jackets
            <br />
            Metal series
            <br />
            Gloss series
            <br />
            Extreme cold line
          </p>
        </div>
        <Button href="/shop?category=outerwear" size="sm">
          <FilterIcon size={16} /> Filters
        </Button>
      </Reveal>

      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-5">
        <li className="col-span-2">
          <Reveal className="h-full">
            <FeatureCard product={feature} />
          </Reveal>
        </li>
        {rest.map((p, i) => (
          <li key={p.id}>
            <Reveal delay={(i % 5) * 0.06}>
              <ProductCard product={p} sizes="(min-width: 1024px) 19vw, 48vw" priority={i < 2} />
            </Reveal>
          </li>
        ))}
        <li className="col-span-2 lg:col-span-1">
          <Reveal className="h-full" delay={0.2}>
            <Link
              href="/shop?category=outerwear"
              className="chamfer group relative flex h-full min-h-[200px] min-w-0 flex-col justify-between gap-6 bg-fg p-6 text-bg transition-colors duration-500 hover:bg-accent hover:text-on-accent lg:min-h-[360px]"
            >
              <Bracket>All outerwear</Bracket>
              <span className="display text-4xl leading-[0.95]">Shop the full collection</span>
              <span className="flex size-12 items-center justify-center rounded-full border border-current transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                <ArrowUpRightIcon size={20} />
              </span>
            </Link>
          </Reveal>
        </li>
      </ul>
    </section>
  );
}

/** Full-width statement band: spray lettering, mountains, manifesto copy and barcode. */
export function Manifesto() {
  const { manifesto } = brand;
  return (
    <section aria-labelledby="manifesto-title" className="relative isolate overflow-hidden bg-deep">
      <div className="absolute inset-0 -z-20">
        {manifesto.image ? (
          <Image src={manifesto.image} alt="" fill sizes="100vw" className="object-cover" />
        ) : (
          // The art fades into the panel colour at the top so there is no hard edge.
          <div
            className="absolute inset-0"
            style={{ maskImage: "linear-gradient(to bottom, transparent 4%, #000 42%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 4%, #000 42%)" }}
          >
            <MountainArt />
          </div>
        )}
      </div>
      <SprayText text={brand.logo.wordmark} className="absolute inset-x-0 top-[5%] -z-10 mx-auto w-[82%] text-fg" opacity={0.36} />

      <div className="container-x relative flex min-h-[560px] flex-col justify-between gap-12 pb-10 pt-12 sm:min-h-[680px] sm:pb-14 sm:pt-16">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <p className="max-w-[26ch] font-mono text-[12px] uppercase leading-relaxed tracking-[0.08em] text-fg">
            {manifesto.body}
            <br />
            <span className="mt-3 inline-block text-muted">
              <Bracket>{manifesto.tag}</Bracket>
            </span>
          </p>
          <p className="max-w-[18ch] text-right font-mono text-[12px] uppercase leading-relaxed tracking-[0.08em] text-fg">{manifesto.aside}</p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-8">
          <h2 id="manifesto-title" className="display text-[clamp(2.5rem,7.5vw,6.25rem)] leading-[0.92] text-white drop-shadow-[0_2px_18px_rgb(10_30_46/0.55)]">
            {manifesto.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
          <div className="flex flex-col items-end gap-2 font-mono text-[11px] uppercase leading-snug tracking-[0.08em] text-white/90 max-sm:items-start">
            <Barcode className="h-6 w-32" />
            <span>
              Goods {brand.name} wear
              <br />
              All rights reserved
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
