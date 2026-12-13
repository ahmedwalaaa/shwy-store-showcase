/**
 * Instagram page. The tiles below are PLACEHOLDERS — product shots that link to the shop.
 * Once you have real posts, put the images in public/instagram/ and list them in `POSTS`
 * with the post's own link (e.g. https://www.instagram.com/p/XXXX/). Set your real
 * profile link in `socials` (src/config/brand.ts).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { ProductMedia } from "@/components/product/ProductMedia";
import { PageHero } from "@/components/ui/Bits";
import { Button } from "@/components/ui/Button";
import { InstagramIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/motion";
import { getProduct } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Instagram",
  description: `Follow ${brand.name} on Instagram (${brand.instagramHandle}) for new drops, behind the scenes and styling ideas.`,
};

const POSTS = [
  ["stealth-shield-puffer", 3],
  ["shwy-reflective-puffer", 0],
  ["cargo-02-utility-pant", 1],
  ["orbit-high-gloss-puffer", 2],
  ["shwy-dad-cap", 0],
  ["glacier-insulated-puffer", 3],
  ["monolith-hoodie", 1],
  ["transit-sling-bag", 0],
  ["icefield-tech-puffer", 2],
] as const;

export default function InstagramPage() {
  const ig = brand.socials.find((s) => s.id === "instagram");

  return (
    <>
      <PageHero
        eyebrow="Instagram"
        title={brand.instagramHandle}
        lead={`New drops, behind the scenes and styling ideas — follow ${brand.name} on Instagram and tag ${brand.instagramHandle} to be featured.`}
      />

      <section aria-label="Follow us" className="container-x flex flex-wrap items-center gap-3 pb-10">
        {ig && (
          <Button href={ig.href} size="lg" target="_blank" rel="noopener noreferrer">
            <InstagramIcon size={20} /> Follow {brand.instagramHandle} (opens in a new tab)
          </Button>
        )}
        <Button href="/shop" size="lg" variant="secondary">
          Shop the looks
        </Button>
      </section>

      <section aria-label="Latest posts" className="container-x pb-20 sm:pb-28">
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
          {POSTS.map(([slug, idx], i) => {
            const p = getProduct(slug);
            if (!p) return null;
            return (
              <li key={slug + idx}>
                <Reveal delay={(i % 3) * 0.06}>
                  <Link href={`/product/${p.slug}`} className="group relative block aspect-square overflow-hidden">
                    <div className="h-full w-full transition-transform duration-[900ms] ease-out-expo group-hover:scale-105">
                      <ProductMedia product={p} index={idx} sizes="(min-width: 640px) 33vw, 50vw" />
                    </div>
                    <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <InstagramIcon size={32} className="text-white" />
                    </span>
                    <span className="sr-only">{p.name}</span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
