"use client";

import { m } from "framer-motion";
import Link from "next/link";
import { brand } from "@/config/brand";
import { helpLinks, mainNav } from "@/config/nav";
import { categories } from "@/lib/catalog";
import { ui, useUi, useWishlist } from "@/lib/stores";
import { Logo } from "../art/Logo";
import { IconButton } from "../ui/Button";
import { ArrowUpRightIcon, CloseIcon, HeartIcon, socialIcons } from "../ui/icons";
import { EASE, Overlay } from "../ui/Overlay";
import { ThemeToggle } from "./ThemeToggle";

const item = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay: 0.12 + i * 0.05 } }),
};

export function MobileNav() {
  const { menu } = useUi();
  const wishlist = useWishlist();
  const close = () => ui.close("menu");

  return (
    <Overlay open={menu} onClose={close} side="left" label="Menu" width="w-full sm:max-w-[480px]" bg="bg-bg">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
        <Link href="/" onClick={close} aria-label={`${brand.name} — home`}>
          <Logo />
        </Link>
        <IconButton label="Close menu" onClick={close} className="-mr-2">
          <CloseIcon size={24} />
        </IconButton>
      </div>

      <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6">
        <ul>
          {mainNav.map((link, i) => (
            <m.li key={link.label} custom={i} variants={item} initial="hidden" animate="show" className="border-b border-line">
              <Link href={link.href} onClick={close} className="display flex min-h-16 items-center justify-between py-2 text-[clamp(2.75rem,13vw,4.25rem)]">
                {link.label}
                <ArrowUpRightIcon size={26} className="text-muted" />
              </Link>
            </m.li>
          ))}
        </ul>

        <m.div custom={mainNav.length} variants={item} initial="hidden" animate="show" className="mt-8">
          <p className="label mb-3 text-muted">Categories</p>
          <ul className="grid grid-cols-2 gap-x-4">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.id}`} onClick={close} className="flex min-h-12 items-center text-[16px] font-medium">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </m.div>

        <m.div custom={mainNav.length + 1} variants={item} initial="hidden" animate="show" className="mt-8">
          <p className="label mb-3 text-muted">Help</p>
          <ul className="grid grid-cols-2 gap-x-4">
            {helpLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close} className="flex min-h-12 items-center text-[16px] text-muted transition-colors hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </m.div>
      </nav>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center">
          <Link
            href="/wishlist"
            onClick={close}
            className="flex min-h-11 items-center gap-2 px-2 text-[13px] font-semibold uppercase tracking-[0.12em]"
          >
            <HeartIcon size={20} />
            Wishlist{wishlist.length ? ` (${wishlist.length})` : ""}
          </Link>
          <ThemeToggle />
        </div>
        <ul className="flex items-center">
          {brand.socials.slice(0, 3).map((s) => {
            const Icon = socialIcons[s.id];
            return (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  className="flex size-11 items-center justify-center transition-colors hover:bg-surface-2"
                >
                  <Icon size={21} />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </Overlay>
  );
}
