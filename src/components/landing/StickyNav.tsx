"use client";

import { m, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { brand } from "@/config/brand";
import { Logo } from "../art/Logo";
import { EASE } from "../ui/Overlay";
import { BagButton, MenuButton, SearchButton, ThemeButton } from "./HeroActions";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Collection", href: "/shop?category=outerwear" },
  { label: "Shop", href: "/shop" },
  { label: "Offers", href: "/shop?sale=1" },
  { label: "Contact", href: "/contact" },
];

/**
 * The hero carries its own nav, so once it scrolls away this compact bar slides
 * in to keep navigation, search and the bag one tap away.
 */
export function StickyNav() {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setShow(y > window.innerHeight * 0.85));

  return (
    <m.header
      initial={{ y: "-110%" }}
      animate={{ y: show ? "0%" : "-110%" }}
      transition={{ duration: 0.5, ease: EASE }}
      aria-hidden={!show}
      inert={!show}
      className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/95"
    >
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label={`${brand.name} — home`} className="flex min-h-11 items-center">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} className="inline-flex min-h-11 items-center px-3.5 text-[14px] text-fg/80 transition-colors hover:text-fg">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeButton className="size-10" />
          <SearchButton className="size-10" />
          <BagButton className="size-10" />
          <MenuButton className="size-10 lg:hidden" />
        </div>
      </div>
    </m.header>
  );
}
