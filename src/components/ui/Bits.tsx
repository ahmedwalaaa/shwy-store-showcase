import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Tag } from "@/data/types";
import { cn, formatPrice } from "@/lib/utils";
import { Bracket } from "./Decor";
import { CaretRightIcon } from "./icons";

/* ── Badge ───────────────────────────────────────────────────────── */
const badgeStyle: Record<Tag | "soldout", string> = {
  new: "bg-fg text-bg",
  bestseller: "border border-fg text-fg",
  limited: "border border-fg text-fg",
  sale: "bg-accent text-on-accent",
  soldout: "bg-surface-2 text-muted",
};
const badgeLabel: Record<Tag | "soldout", string> = {
  new: "New",
  bestseller: "Bestseller",
  limited: "Limited",
  sale: "Sale",
  soldout: "Sold out",
};

export function Badge({ kind, className }: { kind: Tag | "soldout"; className?: string }) {
  return (
    <span className={cn("label inline-flex h-6 items-center px-2 font-medium", badgeStyle[kind], className)}>
      {badgeLabel[kind]}
    </span>
  );
}

/* ── Price ───────────────────────────────────────────────────────── */
export function Price({ price, compareAt, className }: { price: number; compareAt?: number; className?: string }) {
  const sale = compareAt != null && compareAt > price;
  return (
    <span className={cn("inline-flex items-baseline gap-2 tabular-nums", className)}>
      {sale && <span className="sr-only">Sale price</span>}
      <span>{formatPrice(price)}</span>
      {sale && (
        <>
          <span className="sr-only">Regular price</span>
          <s className="text-[0.85em] text-muted">{formatPrice(compareAt)}</s>
        </>
      )}
    </span>
  );
}

/* ── Marquee (pure CSS) ──────────────────────────────────────────── */
export function Marquee({
  items,
  duration = 40,
  className,
  itemClassName,
  separator = "✦",
}: {
  items: string[];
  duration?: number;
  className?: string;
  itemClassName?: string;
  separator?: ReactNode;
}) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {[...items, ...items].map((text, i) => (
        <li key={i} className={cn("flex items-center whitespace-nowrap", itemClassName)}>
          <span>{text}</span>
          <span aria-hidden="true" className="mx-8 text-[0.7em] opacity-70">
            {separator}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn("marquee overflow-hidden", className)}>
      <div className="marquee-track" style={{ "--marquee-duration": `${duration}s` } as CSSProperties}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* ── Breadcrumbs ─────────────────────────────────────────────────── */
export function Breadcrumbs({ items, className }: { items: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="py-2 transition-colors hover:text-fg">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-fg" : undefined}>
                  {item.label}
                </span>
              )}
              {!last && <CaretRightIcon size={12} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ── Section heading ─────────────────────────────────────────────── */
export function SectionHeading({
  eyebrow,
  title,
  action,
  className,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-4", className)}>
      <div>
        {eyebrow && (
          <p className="mb-3 text-muted">
            <Bracket>{eyebrow}</Bracket>
          </p>
        )}
        <Tag className="display text-[clamp(2.5rem,7vw,5.5rem)]">{title}</Tag>
      </div>
      {action}
    </div>
  );
}

/* ── Page hero (used by info pages) ──────────────────────────────── */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line">
      <div className="container-x pb-14 pt-14 sm:pb-20 sm:pt-20">
        <p className="fade-up mb-5 text-muted" style={{ "--d": "0ms" } as CSSProperties}>
          <Bracket>{eyebrow}</Bracket>
        </p>
        <h1 className="display fade-up text-[clamp(3.25rem,11vw,9.5rem)]" style={{ "--d": "80ms" } as CSSProperties}>
          {title}
        </h1>
        {lead && (
          <p className="fade-up mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl" style={{ "--d": "180ms" } as CSSProperties}>
            {lead}
          </p>
        )}
        {children}
      </div>
    </header>
  );
}
