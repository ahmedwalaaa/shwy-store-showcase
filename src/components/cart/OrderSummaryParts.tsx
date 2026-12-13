"use client";

import { useId, useState, type FormEvent } from "react";
import { computeTotals, discountStore, findDiscount, useDiscountCode, type ShippingMethod } from "@/lib/cart";
import { toast } from "@/lib/stores";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "../ui/Button";
import { TagIcon, WarningIcon } from "../ui/icons";

/** Promo code field with applied / invalid states. Shared by the cart page and checkout. */
export function PromoCode({ className }: { className?: string }) {
  const id = useId();
  const code = useDiscountCode();
  const applied = findDiscount(code);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const apply = (e: FormEvent) => {
    e.preventDefault();
    const found = findDiscount(value);
    if (!found) {
      setError(value.trim() ? "That code isn't valid or has expired." : "Enter a promo code.");
      return;
    }
    discountStore.set(found.code);
    setValue("");
    setError("");
    toast(`${found.code} applied — ${found.label}`, "success");
  };

  if (applied) {
    return (
      <div className={cn("flex items-center justify-between gap-3 bg-surface-2 px-4 py-2.5 text-[14px]", className)} role="status">
        <span className="flex min-w-0 items-center gap-2.5">
          <TagIcon size={18} className="shrink-0" />
          <span className="truncate">
            <strong className="font-semibold tracking-wide">{applied.code}</strong> · {applied.label}
          </span>
        </span>
        <button
          type="button"
          onClick={() => discountStore.set(null)}
          aria-label={`Remove promo code ${applied.code}`}
          className="min-h-11 shrink-0 px-2 text-[13px] font-semibold underline underline-offset-4"
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={apply} noValidate className={className}>
      <label htmlFor={id} className="sr-only">
        Promo code
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError("");
          }}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="Promo code"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(
            "min-h-12 min-w-0 flex-1 border bg-surface-2/50 px-4 text-[16px] uppercase tracking-wider text-fg placeholder:normal-case placeholder:tracking-normal placeholder:text-muted",
            error ? "border-danger" : "border-line-strong hover:border-fg focus:border-fg",
          )}
        />
        <Button type="submit" variant="secondary">
          Apply
        </Button>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-2 flex items-start gap-1.5 text-[13px] text-danger">
          <WarningIcon size={16} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
    </form>
  );
}

/** Subtotal / discount / shipping / tax / total rows. */
export function Totals({
  subtotal,
  method = "standard",
  shippingPending,
}: {
  subtotal: number;
  method?: ShippingMethod;
  /** Cart page: shipping depends on the method chosen at checkout. */
  shippingPending?: boolean;
}) {
  const code = useDiscountCode();
  const t = computeTotals({ subtotal, code, method });
  const row = "flex items-baseline justify-between gap-4 text-[15px]";
  return (
    <dl className="space-y-3">
      <div className={row}>
        <dt className="text-muted">Subtotal</dt>
        <dd className="tabular-nums">{formatPrice(t.subtotal, { cents: true })}</dd>
      </div>
      {t.discount > 0 && (
        <div className={row}>
          <dt className="text-muted">Discount ({t.discountDef?.code})</dt>
          <dd className="tabular-nums text-success">−{formatPrice(t.discount, { cents: true })}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-muted">Shipping</dt>
        <dd className="tabular-nums">
          {shippingPending && t.shipping > 0 ? (
            <span className="text-muted">Calculated next</span>
          ) : t.shipping === 0 ? (
            "Free"
          ) : (
            formatPrice(t.shipping, { cents: true })
          )}
        </dd>
      </div>
      <div className={row}>
        <dt className="text-muted">Estimated tax</dt>
        <dd className="tabular-nums">{formatPrice(t.tax, { cents: true })}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <dt className="text-[13px] font-semibold uppercase tracking-[0.12em]">Total</dt>
        <dd className="text-2xl font-semibold tabular-nums">
          {shippingPending && t.shipping > 0 ? formatPrice(t.total - t.shipping, { cents: true }) : formatPrice(t.total, { cents: true })}
        </dd>
      </div>
    </dl>
  );
}
