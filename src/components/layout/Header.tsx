"use client";

import { AnimatePresence, m, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { mainNav } from "@/config/nav";
import { categories, newArrivals, productsByCategory, productSubtitle } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { ui, useWishlist } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { Logo } from "../art/Logo";
import { ProductMedia } from "../product/ProductMedia";
import { Price } from "../ui/Bits";
import { ThemeToggle } from "./ThemeToggle";
import { ArrowRightIcon, BagIcon, CaretDownIcon, HeartIcon, MenuIcon, SearchIcon } from "../ui/icons";
import { EASE } from "../ui/Overlay";

/** Outlined rounded-square icon button used in the header. */
const iconBtn =
  "relative inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-line-strong text-fg transition-colors duration-200 hover:border-fg hover:bg-fg hover:text-bg active:scale-95";

function Count({ n, label }: { n: number; label: string }) {
  if (n <= 0) return null;
  return (
    <span
      key={n}
      aria-hidden="true"
      title={label}
      className="pop absolute -right-1.5 -top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold leading-[18px] text-on-accent tabular-nums"
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const featured = newArrivals(2);
  return (
    <m.div
      id="mega-menu"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: EASE }}
      className="absolute inset-x-0 top-full hidden border-b border-line bg-elevated lg:block"
    >
      <div className="container-x grid grid-cols-[1.1fr_1fr] gap-16 py-10">
        <div>
          <p className="label mb-5 text-muted">[ Shop by category ]</p>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-1">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/shop?category=${c.id}`}
                  onClick={onNavigate}
                  className="group flex items-baseline justify-between gap-4 border-b border-line py-3.5 transition-colors hover:border-fg"
                >
                  <span>
                    <span className="display block text-2xl transition-transform duration-300 ease-out-expo group-hover:translate-x-1.5">{c.label}</span>
                    <span className="mt-0.5 block text-[13px] text-muted">{c.blurb}</span>
                  </span>
                  <span className="label tabular-nums text-muted">{productsByCategory(c.id).length}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/shop"
            onClick={onNavigate}
            className="group mt-6 inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em]"
          >
            Shop everything
            <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
        <div>
          <p className="label mb-5 text-muted">[ Just dropped ]</p>
          <ul className="grid grid-cols-2 gap-5">
            {featured.map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.slug}`} onClick={onNavigate} className="group block">
                  <div className="chamfer-sm relative aspect-[4/5] overflow-hidden">
                    <div className="h-full w-full transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.05]">
                      <ProductMedia product={p} sizes="220px" />
                    </div>
                  </div>
                  <p className="mt-2.5 truncate font-mono text-[12px] font-semibold uppercase tracking-[0.05em]">{p.name}</p>
                  <p className="truncate font-mono text-[12px] uppercase tracking-[0.05em] text-muted">{productSubtitle(p)}</p>
                  <Price price={p.price} compareAt={p.compareAtPrice} className="font-mono text-[13px] font-semibold" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </m.div>
  );
}

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const { count } = useCart();
  const wishlist = useWishlist();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 180);
  });

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMega(true);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(false), 140);
  };

  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mega]);

  return (
    <m.header
      animate={{ y: hidden && !mega ? "-100%" : "0%" }}
      transition={{ duration: 0.45, ease: EASE }}
      onMouseLeave={scheduleClose}
      className="sticky top-0 z-50 border-b border-line bg-bg/95"
    >
      <div className="container-x grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 lg:h-[76px] lg:gap-10">
        <Link href="/" aria-label={`${brand.name} — home`} onClick={() => setMega(false)} className="flex min-h-11 items-center">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center justify-center gap-2 lg:flex">
          {mainNav.map((item) => {
            const active = pathname === item.href.split("?")[0] && !item.href.includes("?");
            const link = (
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMega(false)}
                onFocus={() => ("mega" in item && item.mega ? undefined : setMega(false))}
                className={cn(
                  "group label relative flex min-h-11 items-center gap-[0.7ch] px-3 transition-colors",
                  active ? "text-fg" : "text-fg/80 hover:text-fg",
                )}
              >
                <span aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:-translate-x-0.5">
                  [
                </span>
                <span className={cn(active && "underline decoration-1 underline-offset-[6px]")}>{item.label}</span>
                <span aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5">
                  ]
                </span>
              </Link>
            );
            if ("mega" in item && item.mega) {
              return (
                <div key={item.label} onMouseEnter={openMega} className="flex items-center">
                  {link}
                  <button
                    type="button"
                    aria-expanded={mega}
                    aria-controls="mega-menu"
                    aria-label="Shop categories"
                    onClick={() => setMega((v) => !v)}
                    className="-ml-2 flex size-8 items-center justify-center"
                  >
                    <CaretDownIcon size={13} className={cn("transition-transform duration-300", mega && "rotate-180")} />
                  </button>
                </div>
              );
            }
            return (
              <div key={item.label} onMouseEnter={scheduleClose}>
                {link}
              </div>
            );
          })}
        </nav>

        {/* spacer so the right cluster stays right-aligned on mobile */}
        <div className="col-start-3 flex items-center justify-end gap-2 max-lg:col-start-3">
          <ThemeToggle className={iconBtn} />
          <button type="button" aria-label="Search (press / or ⌘K)" onClick={() => ui.open("search")} className={iconBtn}>
            <SearchIcon size={20} />
          </button>
          <Link
            href="/wishlist"
            aria-label={`Wishlist${wishlist.length ? `, ${wishlist.length} item${wishlist.length > 1 ? "s" : ""}` : ""}`}
            className={cn(iconBtn, "hidden sm:inline-flex")}
          >
            <HeartIcon size={20} />
            <Count n={wishlist.length} label="Wishlist items" />
          </Link>
          <button
            type="button"
            onClick={() => ui.open("cart")}
            aria-label={`Open bag${count ? `, ${count} item${count > 1 ? "s" : ""}` : ", empty"}`}
            className={iconBtn}
          >
            <BagIcon size={20} />
            <Count n={count} label="Bag items" />
          </button>
          <button type="button" aria-label="Open menu" onClick={() => ui.open("menu")} className={cn(iconBtn, "lg:hidden")}>
            <MenuIcon size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>{mega && <MegaMenu onNavigate={() => setMega(false)} />}</AnimatePresence>
    </m.header>
  );
}
