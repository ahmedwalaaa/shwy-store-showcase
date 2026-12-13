import Link from "next/link";
import { brand } from "@/config/brand";
import { seedReviews } from "@/data/reviews";
import { getProduct, getProductById } from "@/lib/catalog";
import { ProductMedia } from "../product/ProductMedia";
import { TextLink } from "../ui/Button";
import { InstagramIcon, RecycleIcon, ReturnIcon, ScissorsIcon, TruckIcon } from "../ui/icons";
import { Reveal } from "../ui/motion";
import { SectionHeading } from "../ui/Bits";
import { Stars } from "../ui/Stars";
import { formatPrice } from "@/lib/utils";

/* ── Lookbook ───────────────────────────────────────────────────── */
const LOOKS = [
  { title: "Summit", items: ["shwy-reflective-puffer", "cargo-02-utility-pant"], lead: "shwy-reflective-puffer", offset: "md:mt-0" },
  { title: "Whiteout", items: ["glacier-insulated-puffer", "shadow-sweatpant"], lead: "glacier-insulated-puffer", offset: "md:mt-16" },
  { title: "Basecamp", items: ["stealth-shield-puffer", "monolith-hoodie"], lead: "stealth-shield-puffer", offset: "md:mt-8" },
] as const;

export function Lookbook() {
  return (
    <section aria-labelledby="lookbook-title" className="container-x py-20 sm:py-28">
      <Reveal>
        <SectionHeading
          eyebrow="Lookbook Arctic 01"
          title={<span id="lookbook-title">Worn at altitude</span>}
          action={<TextLink href="/shop">Shop all looks</TextLink>}
        />
      </Reveal>
      <ol className="mt-12 grid gap-6 md:grid-cols-3 md:gap-5">
        {LOOKS.map((look, i) => {
          const lead = getProduct(look.lead);
          if (!lead) return null;
          return (
            <li key={look.title} className={look.offset}>
              <Reveal delay={i * 0.1}>
                <Link href={`/product/${lead.slug}`} className="group relative block aspect-[4/5] overflow-hidden">
                  <div className="h-full w-full transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.05]">
                    <ProductMedia product={lead} colorIndex={0} index={3} sizes="(min-width: 768px) 32vw, 92vw" />
                  </div>
                  <span className="label absolute left-4 top-4 bg-bg/90 px-2.5 py-1.5">Look 0{i + 1}</span>
                </Link>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="display text-3xl">{look.title}</h3>
                    <p className="mt-1.5 text-[14px] text-muted">
                      {look.items.map((slug, idx) => {
                        const p = getProduct(slug);
                        if (!p) return null;
                        return (
                          <span key={slug}>
                            {idx > 0 && " + "}
                            <Link href={`/product/${p.slug}`} className="underline-offset-4 hover:text-fg hover:underline">
                              {p.name}
                            </Link>
                          </span>
                        );
                      })}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ── Value props ────────────────────────────────────────────────── */
const VALUES = [
  { icon: ScissorsIcon, title: "Heavyweight, always", text: "320–520gsm fabrics, garment dyed and enzyme washed for a lived-in feel from day one." },
  { icon: RecycleIcon, title: "Small runs only", text: "Every style is cut in limited batches, so you're not wearing what everyone else is." },
  { icon: TruckIcon, title: `Free shipping ${formatPrice(brand.shipping.freeThreshold)}+`, text: "Orders ship from our warehouse within 48 hours, tracked end to end." },
  { icon: ReturnIcon, title: `${brand.shipping.returnWindowDays}-day returns`, text: "Not right? Send it back unworn within 30 days for a refund or exchange." },
];

export function ValueProps() {
  return (
    <section aria-label="Why shop with us" className="border-y border-line bg-surface">
      <ul className="container-x grid gap-px py-2 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((v, i) => (
          <li key={v.title}>
            <Reveal delay={i * 0.07} className="h-full">
              <div className="flex h-full flex-col gap-4 py-8 lg:px-6 lg:first:pl-0 lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:border-line">
                <v.icon size={30} />
                <h3 className="text-lg font-semibold">{v.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{v.text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Testimonials (uses placeholder seed reviews) ───────────────── */
export function Testimonials() {
  if (!brand.showSeedReviews) return null;
  // One quote per product and per distinct review text.
  const seenProducts = new Set<string>();
  const seenBodies = new Set<string>();
  const picks = seedReviews
    .filter((r) => r.rating === 5 && r.body.length > 70)
    .filter((r) => {
      if (seenProducts.has(r.productId) || seenBodies.has(r.body)) return false;
      seenProducts.add(r.productId);
      seenBodies.add(r.body);
      return true;
    })
    .slice(0, 3);
  if (!picks.length) return null;
  return (
    <section aria-labelledby="reviews-title" className="container-x py-20 sm:py-28">
      <Reveal>
        <SectionHeading eyebrow="Customer reviews" title={<span id="reviews-title">Heard on the street</span>} />
      </Reveal>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {picks.map((r, i) => {
          const p = getProductById(r.productId);
          return (
            <li key={r.id}>
              <Reveal delay={i * 0.08} className="h-full">
                <figure className="flex h-full flex-col justify-between border border-line p-7">
                  <div>
                    <Stars value={r.rating} size={16} />
                    <blockquote className="mt-5 text-xl font-medium leading-snug">“{r.body}”</blockquote>
                  </div>
                  <figcaption className="mt-8 flex items-center justify-between gap-4 text-[14px]">
                    <span>
                      <span className="block font-semibold">{r.author}</span>
                      <span className="text-muted">{r.location}</span>
                    </span>
                    {p && (
                      <Link href={`/product/${p.slug}`} className="label text-right text-muted underline-offset-4 hover:text-fg hover:underline">
                        {p.name}
                      </Link>
                    )}
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ── Social grid ────────────────────────────────────────────────── */
const SOCIAL = [
  ["shwy-reflective-puffer", 3],
  ["orbit-high-gloss-puffer", 0],
  ["cargo-02-utility-pant", 1],
  ["shwy-dad-cap", 2],
  ["transit-sling-bag", 0],
  ["icefield-tech-puffer", 3],
] as const;

export function SocialGrid() {
  const ig = brand.socials.find((s) => s.id === "instagram");
  return (
    <section aria-labelledby="social-title" className="container-x pb-8 pt-4 sm:pt-10">
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-3 text-muted">On the feed</p>
          <h2 id="social-title" className="display text-[clamp(2rem,5vw,3.5rem)]">
            {brand.instagramHandle}
          </h2>
        </div>
        {ig && (
          <a
            href={ig.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] underline-offset-[6px] hover:underline"
          >
            <InstagramIcon size={20} /> Follow us (opens in a new tab)
          </a>
        )}
      </Reveal>
      <ul className="grid grid-cols-3 gap-1.5 sm:gap-2 md:grid-cols-6">
        {SOCIAL.map(([slug, idx]) => {
          const p = getProduct(slug);
          if (!p) return null;
          return (
            <li key={slug + idx}>
              <Link href={`/product/${p.slug}`} className="group relative block aspect-square overflow-hidden">
                <div className="h-full w-full transition-transform duration-[900ms] ease-out-expo group-hover:scale-110">
                  <ProductMedia product={p} index={idx} sizes="(min-width: 768px) 16vw, 33vw" />
                </div>
                <span className="sr-only">{p.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
