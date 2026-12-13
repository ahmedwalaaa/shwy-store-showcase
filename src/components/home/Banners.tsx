import { brand } from "@/config/brand";
import { getProduct } from "@/lib/catalog";
import { ProductMedia } from "../product/ProductMedia";
import { Button } from "../ui/Button";
import { ArrowRightIcon } from "../ui/icons";
import { Parallax, Reveal } from "../ui/motion";
import { Marquee } from "../ui/Bits";
import { Countdown } from "./Countdown";

/** "Next drop" promo with a live countdown. Edit the date in brand.nextDrop. */
export function DropBanner() {
  const art = getProduct("gridlock-bomber");
  return (
    <section aria-labelledby="drop-title" className="border-y border-line bg-surface">
      <div className="container-x grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <p className="label mb-5 flex items-center gap-3 text-muted">
            <span className="inline-block size-2 animate-pulse rounded-full bg-accent" aria-hidden="true" />
            Next release
          </p>
          <h2 id="drop-title" className="display text-[clamp(3.5rem,11vw,9rem)]">
            {brand.nextDrop.name}
          </h2>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Quilted bombers, new heavyweight fleece and a first look at the winter capsule. Join the list and get the
            link 30 minutes before everyone else.
          </p>
          <div className="mt-9">
            <Countdown first={brand.nextDrop.date} everyDays={brand.nextDrop.everyDays} />
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="#newsletter" size="lg">
              Get early access <ArrowRightIcon size={18} />
            </Button>
          </div>
        </Reveal>
        {art && (
          <Parallax distance={36} className="mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] border border-line">
              <ProductMedia product={art} colorIndex={0} index={3} sizes="(min-width: 1024px) 30vw, 90vw" />
            </div>
          </Parallax>
        )}
      </div>
    </section>
  );
}

/** Full-bleed sale strip — the single place the acid accent is used at scale. */
export function SaleBanner() {
  return (
    <section aria-labelledby="sale-title" className="bg-accent text-on-accent">
      <Marquee
        items={["ARCHIVE SALE", "UP TO 30% OFF", "WHILE STOCK LASTS", "FINAL SALE"]}
        duration={34}
        itemClassName="display py-5 text-[clamp(2.5rem,7vw,5.5rem)]"
        separator="✦"
        className="border-b border-on-accent/20"
      />
      <div className="container-x flex flex-col items-start justify-between gap-6 py-10 sm:flex-row sm:items-center">
        <div>
          <h2 id="sale-title" className="display text-[clamp(1.75rem,4vw,3rem)]">
            Last season. Lowest prices.
          </h2>
          <p className="mt-2 max-w-md">Archive pieces from our first three drops, reduced until they sell out.</p>
        </div>
        <Button href="/shop?sale=1" size="lg" variant="inverse">
          Shop the sale <ArrowRightIcon size={18} />
        </Button>
      </div>
    </section>
  );
}
