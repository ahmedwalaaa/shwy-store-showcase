import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import type { Product } from "@/data/types";
import { cn } from "@/lib/utils";
import { ProductCutout } from "../art/ProductCutout";
import { ArrowRightIcon, StarIcon, socialIcons } from "../ui/icons";
import { BagButton, MenuButton, SearchButton, ThemeButton } from "./HeroActions";

const NAV_A = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Collection", href: "/shop?category=outerwear" },
] as const;
const NAV_B = [
  { label: "Shop", href: "/shop" },
  { label: "Offers", href: "/shop?sale=1" },
  { label: "Contact", href: "/contact" },
] as const;

/** Where each word in the right-hand list leads. */
const WORD_LINKS: Record<string, string> = {
  Explore: "/shop",
  Curate: "/shop?sort=featured",
  Discover: "/shop?sort=newest",
  Imagine: "#collection",
  Style: "/shop?category=outerwear",
  Express: "/about",
};
/** Fades down the list like the reference (kept readable: lowest is ~4.5:1). */
const WORD_OPACITY = [1, 0.7, 0.5];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const linkCls = "inline-flex min-h-9 items-center text-[15px] text-fg transition-colors duration-200 hover:text-fg/60";

/**
 * Black / red landing hero. Desktop uses the reference's absolute composition;
 * on small screens the same pieces stack. Motion is CSS-only (no JS needed).
 */
export function LandingHero({ product, rating }: { product: Product; rating: number | null }) {
  const { landing } = brand;
  const socials = brand.socials.slice(0, 3);

  return (
    <section id="landing-hero" aria-label={`${brand.name} — welcome`} className="relative isolate overflow-hidden">
      {/* ambient backdrop: smoky greys, a red glow behind the model, vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(55% 45% at 16% 64%, var(--hero-a), transparent 70%), radial-gradient(50% 55% at 50% 42%, var(--hero-b), transparent 72%), radial-gradient(60% 50% at 92% 22%, var(--hero-c), transparent 70%), var(--bg)",
        }}
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-bg to-transparent" />

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1760px] flex-col px-5 pb-10 pt-5 lg:block lg:h-[min(100svh,940px)] lg:min-h-[760px] lg:p-0">
        {/* mobile top bar */}
        <div className="flex items-center justify-between lg:hidden">
          <MenuButton />
          <div className="flex gap-2">
            <ThemeButton />
            <SearchButton />
            <BagButton />
          </div>
        </div>

        {/* desktop nav — two columns, top-left */}
        <nav aria-label="Primary" className="fade-up z-20 hidden lg:absolute lg:left-[4.4%] lg:top-[5.4%] lg:grid lg:grid-cols-2 lg:gap-x-14" style={d(100)}>
          <ul>
            {NAV_A.map((n) => (
              <li key={n.label}>
                <Link href={n.href} className={linkCls}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul>
            {NAV_B.map((n) => (
              <li key={n.label}>
                <Link href={n.href} className={linkCls}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* the wordmark */}
        <h1
          aria-label={brand.name}
          className="font-wide z-10 mt-8 select-none text-center text-[clamp(4.25rem,21.5vw,9rem)] text-fg lg:absolute lg:left-1/2 lg:top-[3.4%] lg:mt-0 lg:-translate-x-1/2 lg:text-[clamp(5rem,min(10vw,17.5vh),14rem)] xl:text-[clamp(6rem,min(11.8vw,17.5vh),14rem)]"
        >
          <span className="mask-line" aria-hidden="true">
            <span>{brand.logo.wordmark}</span>
          </span>
        </h1>

        {/* desktop actions — top-right */}
        <div className="fade-up z-20 hidden items-center gap-3 lg:absolute lg:right-[4.4%] lg:top-[4.6%] lg:flex" style={d(200)}>
          <ThemeButton />
          <SearchButton />
          <BagButton />
          <Link
            href={landing.cta.href}
            className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-line-strong bg-fg/[0.05] px-6 text-[14px] text-fg transition-colors duration-300 hover:bg-fg hover:text-bg"
          >
            Get Started
            <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* tagline */}
        <p
          className="fade-up z-20 mt-4 text-balance text-center text-[11px] tracking-[0.3em] text-fg/90 sm:text-[12px] lg:absolute lg:left-1/2 lg:top-[24.2%] lg:mt-0 lg:-translate-x-1/2 lg:whitespace-nowrap lg:tracking-[0.44em]"
          style={d(350)}
        >
          {landing.tagline}
        </p>

        {/* the model / product on the red rounded square */}
        <div
          className="fade-up relative z-10 mx-auto mt-8 aspect-[4/5] w-[86%] max-w-[420px] lg:absolute lg:left-1/2 lg:top-[27%] lg:mt-0 lg:h-[73%] lg:w-auto lg:max-w-none lg:-translate-x-1/2"
          style={d(250)}
        >
          <div aria-hidden="true" className="absolute inset-x-[-3%] top-[1%] h-[50%] rounded-[2.4rem] bg-crimson shadow-[0_30px_80px_-20px_rgb(179_40_43/0.55)] lg:-inset-x-[13%] lg:rounded-[2.8rem]" />
          <div
            className="absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_58%,transparent_96%)]"
          >
            <div className="absolute inset-0 origin-[50%_26%] scale-[1.22] lg:scale-[1.3]">
              {landing.image ? (
                <Image src={landing.image} alt={landing.imageAlt} fill priority sizes="(min-width: 1024px) 45vw, 90vw" className="object-contain object-bottom" />
              ) : (
                <div className="absolute inset-0">
                  <ProductCutout product={product} colorIndex={0} view={0} priority sizes="(min-width: 1024px) 45vw, 90vw" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* the fading word list */}
        <ul
          aria-label="Explore"
          className="fade-up z-20 mt-6 flex flex-wrap justify-center gap-x-5 gap-y-0.5 text-[1.35rem] leading-tight lg:absolute lg:right-[5%] lg:top-[30%] lg:mt-0 lg:flex-col lg:items-end lg:gap-0 lg:text-[clamp(1.4rem,2.2vw,2.15rem)] lg:leading-[1.2]"
          style={d(500)}
        >
          {landing.words.map((w, i) => (
            <li key={w} style={{ opacity: WORD_OPACITY[i] ?? 0.46 }} className="transition-opacity duration-300 hover:opacity-100! focus-within:opacity-100!">
              <Link href={WORD_LINKS[w] ?? "/shop"} className="inline-flex min-h-9 items-center tracking-tight">
                {w}
              </Link>
            </li>
          ))}
        </ul>

        {/* socials — vertical, left */}
        <ul
          aria-label="Social media"
          className="fade-up z-20 mt-6 flex justify-center gap-3 lg:absolute lg:left-[6%] lg:top-[44%] lg:mt-0 lg:flex-col lg:gap-2"
          style={d(600)}
        >
          {socials.map((s) => {
            const Icon = socialIcons[s.id];
            return (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${brand.name} on ${s.label} (opens in a new tab)`}
                  className="inline-flex size-10 items-center justify-center rounded-full text-fg transition-colors duration-300 hover:bg-crimson hover:text-white"
                >
                  <Icon size={22} />
                </a>
              </li>
            );
          })}
        </ul>

        {/* bottom-left note */}
        <div className="fade-up z-20 mt-8 max-w-sm lg:absolute lg:bottom-[6.5%] lg:left-[4.8%] lg:mt-0 lg:w-[min(26vw,340px)]" style={d(700)}>
          {/* Placeholder avatars (initials). Swap for real customer / team photos when you have them. */}
          <div className="mb-3 flex -space-x-3" aria-hidden="true">
            {brand.name
              .toUpperCase()
              .slice(0, 2)
              .split("")
              .map((ch, i) => (
                <span
                  key={ch + i}
                  className={cn(
                    "font-wide grid size-11 place-items-center rounded-full border-2 border-bg text-[15px] tracking-normal",
                    i === 0 ? "bg-crimson text-white" : "bg-fg text-bg",
                  )}
                >
                  {ch}
                </span>
              ))}
          </div>
          <p className="text-[14px] leading-relaxed text-fg/90">{landing.about}</p>
        </div>

        {/* centre CTA */}
        <div className="fade-up z-20 mt-8 lg:absolute lg:bottom-[6.2%] lg:left-1/2 lg:mt-0 lg:-translate-x-1/2" style={d(800)}>
          <Link
            href={landing.cta.href}
            className="group inline-flex h-14 w-full items-center justify-center gap-3 rounded-full border border-line-strong bg-fg/[0.06] px-9 text-[15px] text-fg transition-colors duration-300 hover:bg-fg hover:text-bg lg:w-auto"
          >
            {landing.cta.label}
            <ArrowRightIcon size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* rating badge + red tab */}
        {rating !== null && (
          <div
            role="img"
            aria-label={`Average customer rating: ${rating.toFixed(1)} out of 5`}
            className={cn("fade-up z-20 mt-8 self-end lg:absolute lg:bottom-[12.5%] lg:right-0 lg:mt-0")}
            style={d(900)}
          >
            <div className="relative h-[104px] w-[172px]">
              <div className="absolute bottom-0 right-0 flex h-[60px] w-[136px] items-end rounded-l-xl bg-crimson pb-2.5 pl-5 text-[13px] leading-snug text-white">
                Customer
                <br />
                Rating
              </div>
              <div className="absolute left-0 top-0 z-10 flex items-center gap-1.5 rounded-2xl bg-white px-5 py-2.5 text-black shadow-2xl">
                <span className="font-wide text-[2.5rem] leading-none tracking-[-0.06em]">{rating.toFixed(1)}</span>
                <StarIcon size={14} weight="fill" className="-mt-4 text-amber-500" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
