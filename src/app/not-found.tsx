import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { bestsellers } from "@/lib/catalog";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  const picks = bestsellers(4);
  return (
    <SiteChrome>
      <section className="container-x py-20 sm:py-28">
        <p className="label fade-up text-muted">Error 404</p>
        <h1 className="display fade-up mt-4 text-[clamp(5rem,22vw,19rem)] leading-[0.8]" style={{ "--d": "80ms" } as React.CSSProperties}>
          Lost <span className="text-transparent [-webkit-text-stroke:2px_var(--fg)]">in the whiteout</span>
        </h1>
        <p className="fade-up mt-8 max-w-lg text-lg text-muted" style={{ "--d": "200ms" } as React.CSSProperties}>
          That page doesn&apos;t exist, or it moved. Head back to the shop and find something worth wearing.
        </p>
        <div className="fade-up mt-8 flex flex-wrap gap-3" style={{ "--d": "300ms" } as React.CSSProperties}>
          <Button href="/shop" size="lg">
            Shop all
          </Button>
          <Button href="/" size="lg" variant="secondary">
            Back home
          </Button>
        </div>
      </section>
      <section aria-labelledby="nf-pop" className="container-x pb-8">
        <h2 id="nf-pop" className="display mb-8 text-4xl sm:text-5xl">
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
    </SiteChrome>
  );
}
