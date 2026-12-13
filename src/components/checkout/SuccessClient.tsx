"use client";

import Link from "next/link";
import { brand } from "@/config/brand";
import { useHydrated } from "@/lib/hydrated";
import { useLastOrder } from "@/lib/stores";
import { formatDate, formatPrice } from "@/lib/utils";
import { getProductById } from "@/lib/catalog";
import { ProductMedia } from "../product/ProductMedia";
import { Button } from "../ui/Button";
import { InfoIcon } from "../ui/icons";

const STEPS = ["Order confirmed", "Packed at our warehouse", "Shipped with tracking", "Delivered"];

export function SuccessClient() {
  const hydrated = useHydrated();
  const order = useLastOrder();

  if (!hydrated) {
    return <div className="container-x py-20" aria-busy="true"><div className="skeleton h-64" /></div>;
  }

  if (!order) {
    return (
      <div className="container-x flex flex-col items-start gap-5 py-24 sm:items-center sm:text-center">
        <h1 className="display text-5xl sm:text-7xl">No recent order</h1>
        <p className="max-w-md text-muted">We couldn&apos;t find an order on this device. If you just placed one, check your email for the confirmation.</p>
        <Button href="/shop" size="lg">
          Continue shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="container-x py-12 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <svg viewBox="0 0 64 64" className="size-20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="32" r="29" className="text-line-strong" />
          <path d="M19 33l9 9 17-19" className="draw-check text-fg" />
        </svg>

        <p className="label fade-up mt-8 text-muted" style={{ "--d": "100ms" } as React.CSSProperties}>
          Order {order.id}
        </p>
        <h1 className="display fade-up mt-3 text-[clamp(3rem,10vw,7.5rem)]" style={{ "--d": "180ms" } as React.CSSProperties}>
          Thank you.
        </h1>
        <p className="fade-up mt-5 max-w-xl text-lg text-muted" style={{ "--d": "280ms" } as React.CSSProperties}>
          Your order is confirmed. A receipt is on its way to <strong className="font-semibold text-fg">{order.email}</strong>, and we&apos;ll email tracking as soon as it ships.
        </p>

        {brand.demoMode && (
          <div className="mt-8 flex gap-3 border border-line-strong bg-surface p-4 text-[14px]" role="note">
            <InfoIcon size={22} className="mt-0.5 shrink-0" />
            <p>
              <strong className="font-semibold">This was a demo order.</strong> No payment was taken and nothing will ship. Connect a payment provider to go live.
            </p>
          </div>
        )}

        <ol className="mt-12 grid gap-px border-y border-line sm:grid-cols-4" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-3 py-4 sm:flex-col sm:items-start sm:gap-2 sm:pr-4">
              <span className={`flex size-7 items-center justify-center text-[13px] font-bold ${i === 0 ? "bg-accent text-on-accent" : "border border-line-strong text-muted"}`}>{i + 1}</span>
              <span className={`text-[14px] ${i === 0 ? "font-semibold" : "text-muted"}`}>{s}</span>
            </li>
          ))}
        </ol>

        <section aria-labelledby="order-items" className="mt-12">
          <h2 id="order-items" className="mb-5 text-[13px] font-semibold uppercase tracking-[0.12em]">
            Items ({order.lines.reduce((n, l) => n + l.qty, 0)})
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {order.lines.map((l) => {
              const p = getProductById(l.productId);
              const ci = p ? Math.max(0, p.colors.findIndex((c) => c.name === l.color)) : 0;
              return (
                <li key={`${l.productId}-${l.color}-${l.size}`} className="flex items-center gap-4 py-4">
                  {p && (
                    <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden border border-line">
                      <ProductMedia product={p} colorIndex={ci} sizes="64px" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{l.name}</p>
                    <p className="text-[14px] text-muted">
                      {l.color}
                      {l.size !== "OS" && <> · {l.size}</>} · Qty {l.qty}
                    </p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatPrice(l.price * l.qty, { cents: true })}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <section aria-labelledby="ship-to">
            <h2 id="ship-to" className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em]">
              Shipping to
            </h2>
            <address className="space-y-0.5 not-italic text-muted">
              {order.address.map((line, i) => (
                <p key={i} className={i === 0 ? "font-semibold text-fg" : undefined}>
                  {line}
                </p>
              ))}
            </address>
            <p className="mt-3 text-[14px] text-muted">
              {order.shippingLabel} · placed {formatDate(order.createdAt)}
            </p>
          </section>
          <section aria-labelledby="totals">
            <h2 id="totals" className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em]">
              Summary
            </h2>
            <dl className="space-y-2 text-[15px]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatPrice(order.subtotal, { cents: true })}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount ({order.discountCode})</dt><dd className="tabular-nums text-success">−{formatPrice(order.discount, { cents: true })}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{order.shipping === 0 ? "Free" : formatPrice(order.shipping, { cents: true })}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd className="tabular-nums">{formatPrice(order.tax, { cents: true })}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(order.total, { cents: true })}</dd></div>
            </dl>
          </section>
        </div>

        <div className="mt-14 flex flex-wrap gap-3">
          <Button href="/shop" size="lg">
            Continue shopping
          </Button>
          <Button href="/contact?topic=order" size="lg" variant="secondary">
            Need help with this order?
          </Button>
        </div>
        <p className="mt-6 text-[13px] text-muted">
          Questions? <Link href="/faq" className="underline underline-offset-4 hover:text-fg">Read the FAQ</Link> or email{" "}
          <a href={`mailto:${brand.contact.email}`} className="underline underline-offset-4 hover:text-fg">{brand.contact.email}</a>.
        </p>
      </div>
    </div>
  );
}
